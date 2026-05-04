import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function show(value, fallback = '-') {
  if (value === null || value === undefined) return fallback;
  const s = String(value).trim();
  return s || fallback;
}

function money(value) {
  return `BDT ${Number(value || 0).toLocaleString()}`;
}

function dateText(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
}

function normalizeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:image/')) return raw;
  if (raw.startsWith('/')) return raw;
  if (raw.startsWith('uploads/')) return `/${raw}`;
  return raw;
}

function toAbsoluteUrl(url) {
  const src = normalizeUrl(url);
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:image/')) return src;
  const fileServer = process.env.NEXT_PUBLIC_FILE_SERVER_URL || 'http://localhost:4000';
  const appServer  = process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000';
  if (src.startsWith('/uploads/')) return `${fileServer.replace(/\/$/, '')}${src}`;
  return `${appServer.replace(/\/$/, '')}${src.startsWith('/') ? '' : '/'}${src}`;
}

function extractUploadsPath(input) {
  const value = String(input || '').trim();
  if (!value) return '';
  if (value.startsWith('/uploads/')) return value;
  if (value.startsWith('uploads/'))  return `/${value}`;
  try {
    const url = new URL(value);
    if (url.pathname.startsWith('/uploads/')) return url.pathname;
  } catch { return ''; }
  return '';
}

async function readLocalUploadBytes(input) {
  const uploadPath = extractUploadsPath(input);
  if (!uploadPath) return null;
  try {
    const relative = uploadPath.replace(/^\/uploads\//, '').replaceAll('/', path.sep);
    const fullPath  = path.join(process.cwd(), 'file-upload-server', 'uploads', relative);
    return await fs.readFile(fullPath);
  } catch { return null; }
}

async function fetchImageBytes(url) {
  const local = await readLocalUploadBytes(url);
  if (local) return local;
  const src = toAbsoluteUrl(url);
  if (!src) return null;
  try {
    if (src.startsWith('data:image/')) {
      return Buffer.from(src.split(',')[1] || '', 'base64');
    }
    const res = await fetch(src);
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return readLocalUploadBytes(src);
  }
}

async function embedImage(pdfDoc, url) {
  const bytes = await fetchImageBytes(url);
  if (!bytes) return null;
  try { return await pdfDoc.embedJpg(bytes); } catch {}
  try { return await pdfDoc.embedPng(bytes); } catch {}
  return null;
}

function wrapText(font, text, size, maxWidth) {
  const raw = String(text || '').replace(/\s+/g, ' ').trim();
  if (!raw) return ['-'];
  const words = raw.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(_req, { params }) {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  await dbConnect();

  const inv = await Investment.findById(id)
    .populate('investor', 'name email phone address')
    .populate('project',  'title projectType profitPercent duration')
    .lean();

  if (!inv) return NextResponse.json({ error: 'Investment not found' }, { status: 404 });

  const project  = inv.project  || {};
  const investor = inv.investor || {};
  const doc      = inv.investmentDocument || {};
  const nominees = Array.isArray(doc.nominees) ? doc.nominees : [];

  const senderAccountNumber = String(
    doc.senderAccountNumber                  ||
    doc.senderAccountNo                      ||
    doc.senderAccount                        ||
    doc.paymentSenderAccount                 ||
    doc.paymentDetails?.senderAccountNumber  ||
    doc.payment?.senderAccountNumber         ||
    inv.senderAccountNumber                  || ''
  ).trim();

  const profitText = project.projectType === 'Murabaha'
    ? `${Number(project.profitPercent || 0)}%`
    : 'At Maturity';

  // ── Embed fonts & images ───────────────────────────────────────────────────
  const pdfDoc = await PDFDocument.create();
  const FONT   = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const BOLD   = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const applicantPhoto = await embedImage(pdfDoc, doc.applicantPhotoUrl);
  const signaturePhoto = await embedImage(pdfDoc,
    doc.signatureImageUrl || doc.applicantSignatureImageUrl ||
    doc.signature || doc.signatureUrl || doc.signatureName);
  const nomineePhotos  = await Promise.all(nominees.map(n => embedImage(pdfDoc, n.photoUrl)));

  // ── Layout constants ───────────────────────────────────────────────────────
  const PW = 595.28;
  const PH = 841.89;

  const MH        = 50;                    // horizontal margin (left & right)
  const HEADER_H  = 64;
  const FOOTER_H  = 36;
  const BODY_TOP  = PH - HEADER_H - 24;   // y where content begins
  const BODY_BTM  = FOOTER_H + 20;        // y where content must stop
  const CW        = PW - MH * 2;

  // Row typography
  const LABEL_SIZE = 7.5;
  const VALUE_SIZE = 9.5;
  const LINE_H     = 13;    // line height for wrapped value text
  const ROW_PAD_T  = 10;    // padding-top inside a row
  const ROW_PAD_B  = 10;    // padding-bottom inside a row
  // Standard row: label(7.5) + gap(5) + value(9.5) + padding top+bottom
  const ROW_H      = ROW_PAD_T + LABEL_SIZE + 5 + VALUE_SIZE + ROW_PAD_B; // ~42
  const PHOTO_H    = 96;

  // Colours
  const NAVY    = rgb(0.08, 0.18, 0.38);
  const GOLD    = rgb(0.70, 0.54, 0.16);
  const C_TEXT  = rgb(0.10, 0.12, 0.18);
  const C_LABEL = rgb(0.45, 0.49, 0.57);
  const C_RULE  = rgb(0.86, 0.88, 0.92);
  const C_ALT   = rgb(0.972, 0.975, 0.988);
  const C_WHITE = rgb(1, 1, 1);

  // ── State ──────────────────────────────────────────────────────────────────
  let page   = null;
  let curY   = 0;
  let pgNo   = 0;
  let rowIdx = 0;

  // ── Primitives ─────────────────────────────────────────────────────────────
  const txt = (str, x, ty, { size = 9.5, isBold = false, color = C_TEXT } = {}) =>
    page.drawText(String(str ?? ''), { x, y: ty, size, font: isBold ? BOLD : FONT, color });

  const hline = (x, ty, w, thickness = 0.4, color = C_RULE) =>
    page.drawLine({ start: { x, y: ty }, end: { x: x + w, y: ty }, thickness, color });

  const fill = (x, ty, w, h, color) =>
    page.drawRectangle({ x, y: ty, width: w, height: h, color });

  const vline = (x, y1, y2, thickness = 0.4, color = C_RULE) =>
    page.drawLine({ start: { x, y: y1 }, end: { x, y: y2 }, thickness, color });

  // ── Page chrome ────────────────────────────────────────────────────────────
  const paintPage = (isFirst) => {
    fill(0, PH - HEADER_H, PW, HEADER_H, NAVY);
    fill(0, PH - HEADER_H - 3, PW, 3, GOLD);

    // Vertically centre all text within the 64px header band
    const hMid = PH - HEADER_H / 2; // midpoint of header band

    // Left: company name
    txt('APYZ VENTURE', MH, hMid - 6, { size: 13, isBold: true, color: C_WHITE });

    // Centre: document title
    const title  = isFirst ? 'INVESTMENT APPLICATION FORM' : 'INVESTMENT APPLICATION (CONTINUED)';
    const titleW = BOLD.widthOfTextAtSize(title, 11);
    txt(title, PW / 2 - titleW / 2, hMid - 5, { size: 11, isBold: true, color: C_WHITE });

    // Right: date — right-aligned
    const dateStr = `Date: ${dateText(new Date())}`;
    const dateW   = FONT.widthOfTextAtSize(dateStr, 7.5);
    txt(dateStr, PW - MH - dateW, hMid - 4, { size: 7.5, color: rgb(0.70, 0.76, 0.88) });

    fill(0, 0, PW, FOOTER_H, rgb(0.97, 0.975, 0.99));
    hline(MH, FOOTER_H, CW, 0.6, C_RULE);
    txt('APYZ VENTURE  ·  Confidential', MH, 13, { size: 7, color: C_LABEL });
    txt(`Page ${pgNo}`, PW / 2 - 12, 13, { size: 7, color: C_LABEL });
    txt(`© ${new Date().getFullYear()} Apyz Venture. All rights reserved.`,
        PW - MH - 158, 13, { size: 7, color: C_LABEL });
  };

  const newPage = (isFirst = false) => {
    page  = pdfDoc.addPage([PW, PH]);
    pgNo += 1;
    paintPage(isFirst);
    curY   = BODY_TOP;
    rowIdx = 0;
  };

  const needSpace = (h) => { if (curY - h < BODY_BTM) newPage(false); };

  // ── Section heading ────────────────────────────────────────────────────────
  const section = (num, title) => {
    needSpace(44);
    curY -= 16;
    // Number badge
    fill(MH, curY - 15, 16, 15, NAVY);
    txt(String(num), MH + 4, curY - 12, { size: 8, isBold: true, color: C_WHITE });
    // Title
    txt(title.toUpperCase(), MH + 22, curY - 12, { size: 9, isBold: true, color: NAVY });
    // Underline rule
    hline(MH, curY - 18, CW, 0.9, NAVY);
    curY  -= 28;
    rowIdx = 0;
  };

  // ── Data row ───────────────────────────────────────────────────────────────
  // Design rules:
  //   - Every other row gets a barely-visible tint (no heavy borders)
  //   - Single thin bottom rule divides rows
  //   - No vertical lines between columns — columns separated by whitespace only
  //   - Label sits at top of cell in small grey; value below with generous gap
  const drawRow = (cols, rowH = ROW_H) => {
    needSpace(rowH);

    if (rowIdx % 2 !== 0) fill(MH, curY - rowH, CW, rowH, C_ALT);

    const colW = CW / cols.length;

    cols.forEach((col, i) => {
      const cx   = MH + i * colW;
      const maxW = colW - 22;
      const labelY = curY - ROW_PAD_T - LABEL_SIZE;
      const valueY = labelY - 6 - VALUE_SIZE;

      txt(col.label, cx + 11, labelY, { size: LABEL_SIZE, color: C_LABEL });

      if (col.image) {
        const img   = col.image;
        const ratio = Math.min(maxW / img.width, (rowH - ROW_PAD_T - 8) / img.height);
        const iw    = img.width  * ratio;
        const ih    = img.height * ratio;
        page.drawImage(img, {
          x: cx + (colW - iw) / 2,
          y: curY - rowH + (rowH - ROW_PAD_T - 4 - ih) / 2 + 4,
          width: iw, height: ih,
        });
      } else {
        const maxLines = Math.max(1, Math.floor((rowH - ROW_PAD_T - LABEL_SIZE - 6 - ROW_PAD_B) / LINE_H));
        const lines    = wrapText(FONT, show(col.value), VALUE_SIZE, maxW).slice(0, maxLines);
        lines.forEach((ln, li) =>
          txt(ln, cx + 11, valueY - li * LINE_H, { size: VALUE_SIZE }));
      }
    });

    // Single thin bottom separator — no top line, no side lines
    hline(MH, curY - rowH, CW, 0.4, C_RULE);
    curY   -= rowH;
    rowIdx += 1;
  };

  // Convenience wrappers
  const r1 = (label, value, opts = {}) =>
    drawRow([{ label, value, image: opts.img }], opts.h || ROW_H);

  const r2 = (l1, v1, l2, v2, opts = {}) =>
    drawRow([
      { label: l1, value: v1, image: opts.img1 },
      { label: l2, value: v2, image: opts.img2 },
    ], opts.h || ROW_H);

  // ── Document content ───────────────────────────────────────────────────────
  newPage(true);

  // ── drawWithPhoto: renders left info rows alongside a tall right photo column ──
  // photoImg: embedded pdf-lib image or null
  // leftRowsFn: function that draws the left-side rows, receives (leftColW)
  // photoLabel: label string for the photo column
  const drawWithPhoto = (photoImg, photoLabel, leftRowsFn) => {
    if (!photoImg) {
      // No photo — just draw rows normally full width
      leftRowsFn(CW);
      return;
    }

    // Measure total height the left rows will occupy by doing a dry-run with a counter
    // We know we have 3 standard rows of ROW_H each
    const leftW   = CW * 0.72;   // left columns take 72% of content width
    const rightW  = CW * 0.28;   // photo column takes 28%
    const rightX  = MH + leftW;
    const numRows = 3;
    const totalH  = ROW_H * numRows;

    needSpace(totalH + 4);

    const startY = curY;

    // Draw left rows constrained to leftW
    const origDrawRow = drawRow;  // save — we'll override colW via a scoped helper

    // Draw each left row manually scoped to leftW
    const drawLeftRow = (cols, rowH = ROW_H) => {
      needSpace(rowH);
      if (rowIdx % 2 !== 0) fill(MH, curY - rowH, leftW, rowH, C_ALT);

      const colW = leftW / cols.length;
      cols.forEach((col, i) => {
        const cx     = MH + i * colW;
        const maxW   = colW - 22;
        const labelY = curY - ROW_PAD_T - LABEL_SIZE;
        const valueY = labelY - 6 - VALUE_SIZE;
        txt(col.label, cx + 11, labelY, { size: LABEL_SIZE, color: C_LABEL });
        const lines = wrapText(FONT, show(col.value), VALUE_SIZE, maxW)
          .slice(0, Math.max(1, Math.floor((rowH - ROW_PAD_T - LABEL_SIZE - 6 - ROW_PAD_B) / LINE_H)));
        lines.forEach((ln, li) => txt(ln, cx + 11, valueY - li * LINE_H, { size: VALUE_SIZE }));
      });
      hline(MH, curY - rowH, leftW, 0.4, C_RULE);
      curY   -= rowH;
      rowIdx += 1;
    };

    leftRowsFn(leftW, drawLeftRow);

    const endY = curY;
    const photoBoxH = startY - endY;

    // Draw photo column — fills the exact same vertical space as the left rows
    // Subtle tint background for the photo column
    fill(rightX, endY, rightW, photoBoxH, rgb(0.975, 0.978, 0.992));
    // Left border of photo column (thin vertical rule)
    vline(rightX, endY, startY, 0.5, C_RULE);
    // Bottom border
    hline(rightX, endY, rightW, 0.4, C_RULE);

    // Centre photo in the box
    const imgArea  = rightW - 16;
    const imgAreaH = photoBoxH - 16;
    const ratio    = Math.min(imgArea / photoImg.width, imgAreaH / photoImg.height);
    const iw       = photoImg.width  * ratio;
    const ih       = photoImg.height * ratio;
    page.drawImage(photoImg, {
      x: rightX + (rightW - iw) / 2,
      y: endY + (photoBoxH - ih) / 2,
      width: iw, height: ih,
    });
  };

  // 1. Personal Information
  section(1, 'Personal Information');
  drawWithPhoto(applicantPhoto, 'Applicant Photograph', (leftW, drawLeftRow) => {
    const rr2 = drawLeftRow
      ? (l1, v1, l2, v2) => drawLeftRow([{ label: l1, value: v1 }, { label: l2, value: v2 }])
      : (l1, v1, l2, v2) => r2(l1, v1, l2, v2);
    rr2('Full Name',           show(doc.fullName, investor.name),
        'NID / Passport No.',  show(doc.nidOrPassport));
    rr2('Residential Address', show(doc.address, investor.address),
        'Primary Phone',       show(doc.phone, investor.phone));
    rr2('Alternate Phone',     show(doc.alternatePhone),
        'Email Address',       show(investor.email));
  });

  // 2. Bank Details
  section(2, 'Bank Details');
  r2('Bank Name',      show(doc.bankDetails?.bankName),
     'Account Name',   show(doc.bankDetails?.accountName));
  r2('Account Number', show(doc.bankDetails?.accountNumber),
     'Branch',         show(doc.bankDetails?.branch));
  r1('Routing Number', show(doc.bankDetails?.routingNumber));

  // 3. Nominee Information
  section(3, 'Nominee Information');
  if (!nominees.length) {
    r1('Nominees', 'No nominee information has been submitted.');
  } else {
    nominees.forEach((nominee, idx) => {
      needSpace(ROW_H + 22);
      curY -= 10;
      txt(`Nominee ${idx + 1}`, MH, curY - 2, { size: 9, isBold: true, color: NAVY });
      hline(MH, curY - 7, CW, 0.5, C_RULE);
      curY  -= 16;
      rowIdx = 0;

      drawWithPhoto(nomineePhotos[idx], `Nominee ${idx + 1} Photograph`, (leftW, drawLeftRow) => {
        const rr2 = drawLeftRow
          ? (l1, v1, l2, v2) => drawLeftRow([{ label: l1, value: v1 }, { label: l2, value: v2 }])
          : (l1, v1, l2, v2) => r2(l1, v1, l2, v2);
        const rr1 = drawLeftRow
          ? (l1, v1) => drawLeftRow([{ label: l1, value: v1 }])
          : (l1, v1) => r1(l1, v1);
        rr2('Full Name',      show(nominee.name),
            'Relationship',   show(nominee.relation));
        rr2('NID / Passport', show(nominee.nidOrPassport),
            'Phone',          show(nominee.phone));
        rr1('Address',        show(nominee.address));
      });

      needSpace(ROW_H + 24);
      curY -= 16;  // top padding before the sub-heading
      txt('Nominee Bank Details', MH, curY - 2, { size: 8.5, isBold: true, color: NAVY });
      hline(MH, curY - 8, CW, 0.4, C_RULE);
      curY  -= 18;
      rowIdx = 0;

      r2('Bank Name',      show(nominee.bankDetails?.bankName),
         'Account Name',   show(nominee.bankDetails?.accountName));
      r2('Account No.',    show(nominee.bankDetails?.accountNumber),
         'Branch',         show(nominee.bankDetails?.branch));
      r1('Routing Number', show(nominee.bankDetails?.routingNumber));
      curY -= 8;
    });
  }

  // 4. Investment Details
  section(4, 'Investment Details');
  r2('Investment Amount', money(inv.amount),
     'Investment By',     show(doc.investmentBy, 'Self'));
  r2('Project Title',     show(project.title),
     'Project Type',      show(project.projectType));
  r2('Profit / Return',   profitText,
     'Duration',          `${show(project.duration)} months`);

  // Payment Reference block
  needSpace(72);
  curY -= 16;
  const prH = 54;
  fill(MH, curY - prH, CW, prH, rgb(0.965, 0.970, 0.990));
  hline(MH, curY,       CW, 0.6, rgb(0.76, 0.80, 0.90));
  hline(MH, curY - prH, CW, 0.6, rgb(0.76, 0.80, 0.90));
  txt('Payment Reference', MH + 10, curY - 12, { size: 8, isBold: true, color: NAVY });

  const pColW = CW / 3;
  const pFields = [
    ['Payment Method',        show(doc.paymentMethod)],
    ['Transaction ID',        show(doc.transactionId)],
    ['Sender Account Number', show(senderAccountNumber)],
  ];
  pFields.forEach(([lbl, val], i) => {
    const cx = MH + i * pColW;
    txt(lbl,       cx + 11, curY - 27, { size: LABEL_SIZE, color: C_LABEL });
    txt(show(val), cx + 11, curY - 27 - 6 - VALUE_SIZE, { size: VALUE_SIZE });
    if (i < 2) vline(cx + pColW, curY - 18, curY - prH + 6);
  });
  curY -= prH + 10;

  // 5. Signature block
  needSpace(100);
  hline(MH, curY, CW, 0.8, NAVY);
  curY -= 22;

  const sigColW = (CW - 30) / 2;
  const sigRX   = MH + sigColW + 30;

  txt('Authorised Signatory', MH,    curY, { size: 8, isBold: true, color: NAVY });
  txt('Date of Submission',   sigRX, curY, { size: 8, isBold: true, color: NAVY });
  curY -= 12;

  const sigH = 56;
  fill(MH, curY - sigH, sigColW, sigH, C_WHITE);
  // Box border — 4 individual lines (pdf-lib does not support borderColor on fillRect)
  hline(MH,            curY,         sigColW, 0.6, C_RULE);
  hline(MH,            curY - sigH,  sigColW, 0.6, C_RULE);
  vline(MH,            curY - sigH,  curY,    0.6, C_RULE);
  vline(MH + sigColW,  curY - sigH,  curY,    0.6, C_RULE);

  if (signaturePhoto) {
    const ratio = Math.min((sigColW - 14) / signaturePhoto.width, (sigH - 10) / signaturePhoto.height);
    page.drawImage(signaturePhoto, {
      x: MH + 7, y: curY - sigH + 5,
      width:  signaturePhoto.width  * ratio,
      height: signaturePhoto.height * ratio,
    });
  } else {
    txt('(Signature)', MH + sigColW / 2 - 24, curY - sigH / 2 + 4, { size: 8, color: rgb(0.75, 0.77, 0.82) });
  }

  txt(dateText(doc.signedAt || inv.createdAt), sigRX, curY - 22, { size: VALUE_SIZE });
  hline(sigRX, curY - 30, sigColW, 0.6, C_RULE);
  txt('(dd / mm / yyyy)', sigRX, curY - 41, { size: 7, color: C_LABEL });

  curY -= sigH + 10;

  // ── Return ─────────────────────────────────────────────────────────────────
  const pdfBytes = await pdfDoc.save();
  return new NextResponse(pdfBytes, {
    status: 200,
    headers: {
      'Content-Type':        'application/pdf',
      'Content-Length':      String(pdfBytes.byteLength),
      'Content-Disposition': `attachment; filename="investment-application-${id}.pdf"`,
      'Cache-Control':       'no-store',
    },
  });
}