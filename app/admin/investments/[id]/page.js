import Icon from "@/components/Icon";
import { getInvestment } from "@/actions/investments";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";

function show(value, fallback = "-") {
  if (value === null || value === undefined) return fallback;
  const str = String(value).trim();
  return str ? str : fallback;
}

function money(value) {
  return `BDT ${Number(value || 0).toLocaleString()}`;
}

function dateText(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString();
}

function normalizeAssetUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("data:image/")
  )
    return raw;
  if (raw.startsWith("/")) return raw;
  if (raw.startsWith("uploads/")) return `/${raw}`;
  return raw;
}

function looksLikeImagePath(value) {
  const url = normalizeAssetUrl(value).toLowerCase();
  return (
    Boolean(url) &&
    (url.includes("/uploads/") ||
      url.startsWith("data:image/") ||
      /\.(png|jpe?g|gif|webp|svg|bmp|avif)(\?.*)?$/.test(url))
  );
}

export default async function InvestmentDetailPage({ params }) {
  const session = await auth();
  const isAdmin = session?.user?.role === "Admin";
  const { id } = await params;
  const inv = await getInvestment(id);
  if (!inv) notFound();

  const project = inv.project || {};
  const doc = inv.investmentDocument || {};
  const investor = inv.investor || {};
  const nominees = Array.isArray(doc.nominees) ? doc.nominees : [];
  const senderAccountNumber = String(
    doc.senderAccountNumber ||
      doc.senderAccountNo ||
      doc.senderAccount ||
      doc.paymentSenderAccount ||
      doc.paymentDetails?.senderAccountNumber ||
      doc.payment?.senderAccountNumber ||
      doc.bankDetails?.accountNumber ||
      inv.senderAccountNumber ||
      "",
  ).trim();
  const signatureUrl = normalizeAssetUrl(
    doc.signatureImageUrl ||
      doc.applicantSignatureImageUrl ||
      doc.signature ||
      doc.signatureUrl ||
      doc.signatureName ||
      inv.signatureImageUrl ||
      inv.signatureName,
  );
  const hasSignatureImage = looksLikeImagePath(signatureUrl);
  const hasSignatureText = Boolean(signatureUrl) && !hasSignatureImage;
  const applicantPhotoUrl = normalizeAssetUrl(doc.applicantPhotoUrl);
  const supportingDocumentUrl = normalizeAssetUrl(doc.supportingDocumentUrl);
  const supportingDocumentName = show(
    doc.supportingDocumentName ||
      (supportingDocumentUrl ? supportingDocumentUrl.split("/").pop() : ""),
    "Attached document",
  );

  const fullName = show(doc.fullName, investor.name || "-");
  const address = show(doc.address, investor.address || "-");
  const phone = show(doc.phone, investor.phone || "-");
  const profitText =
    project.projectType === "Murabaha"
      ? `${Number(project.profitPercent || 0)}%`
      : "At Maturity";

  return (
    <div className="space-y-4">
      {inv.status === "Rejected" && inv.rejectionReason ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold mb-1">Rejection Comment</p>
          <p>{inv.rejectionReason}</p>
        </div>
      ) : null}
      <div className="flex items-center gap-4">
        <Link href="/admin/investments" className="btn-outline text-sm py-2">
          <Icon className="fas fa-arrow-left"></Icon>
        </Link>
        <h1 className="text-2xl font-semibold text-[#103456]">
          Investment Details
        </h1>
        {isAdmin ? (
          <Link href={`/admin/investments/${id}/edit`} className="btn-outline text-sm py-2">
            <Icon className="fas fa-edit"></Icon> Edit
          </Link>
        ) : null}
        <a
          href={`/api/admin/investments/${id}/application-pdf`}
          className="btn-outline text-sm py-2"
          download
        >
          <Icon className="fas fa-download"></Icon> Download PDF
        </a>
      </div>

      <div className="mx-auto max-w-5xl bg-white shadow-lg border border-blue-100">
        <div className="text-center py-8 px-8 border-b-2 border-blue-700">
          <h2 className="text-4xl font-bold text-blue-800 mb-2">
            INVESTMENT APPLICATION FORM
          </h2>
        </div>

        <div className="p-6 md:p-12 space-y-10">
          <section>
            <h3 className="text-2xl font-bold text-blue-800 mb-6 pb-2 border-b border-blue-100">
              1. Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Full Name *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {fullName}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">NID / Passport *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.nidOrPassport)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Address *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {address}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Phone *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {phone}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Alternate Phone</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.alternatePhone)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Photo *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {applicantPhotoUrl ? (
                    <a
                      href={applicantPhotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block"
                    >
                      <img
                        src={applicantPhotoUrl}
                        alt="Applicant passport"
                        className="h-32 w-24 rounded object-cover border border-blue-100"
                      />
                    </a>
                  ) : (
                    <span className="text-gray-500 italic">
                      No photo uploaded
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-bold text-blue-800 mb-6 pb-2 border-b border-blue-100">
              2. Bank Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Bank Name *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.bankDetails?.bankName)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Account Name *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.bankDetails?.accountName)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Account Number *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.bankDetails?.accountNumber)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Branch *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.bankDetails?.branch)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Routing Number *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.bankDetails?.routingNumber)}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-bold text-blue-800 mb-6 pb-2 border-b border-blue-100">
              3. Nominee Information
            </h3>
            <div className="space-y-6">
              {nominees.length === 0 && (
                <div className="border border-gray-300 p-4 text-gray-500 rounded">
                  No nominee information submitted.
                </div>
              )}

              {nominees.map((nominee, idx) => (
                <div key={idx} className="space-y-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-800 mb-4 bg-gray-100 px-4 py-2">
                      Nominee {idx + 1}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Name</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.name)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Relation</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.relation)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          NID / Passport
                        </p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.nidOrPassport)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Phone</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.phone)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Address</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.address)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Photo</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {nominee.photoUrl ? (
                            <a
                              href={nominee.photoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block"
                            >
                              <img
                                src={nominee.photoUrl}
                                alt={`Nominee ${idx + 1}`}
                                className="h-32 w-24 rounded object-cover border border-blue-100"
                              />
                            </a>
                          ) : (
                            <span className="text-gray-500 italic">
                              No photo uploaded
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-base font-bold text-gray-700 mb-3 border-t border-gray-300 pt-4">
                      Nominee Bank Details
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Bank Name</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.bankDetails?.bankName)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Account Name
                        </p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.bankDetails?.accountName)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Account Number
                        </p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.bankDetails?.accountNumber)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Branch</p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.bankDetails?.branch)}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Routing Number
                        </p>
                        <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                          {show(nominee.bankDetails?.routingNumber)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-6 pb-2 border-b border-blue-100 flex items-center justify-between gap-3">
              <h3 className="text-2xl font-bold text-blue-800">
                4. Investment Details
              </h3>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  Investment Amount (BDT) *
                </p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {money(inv.amount)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Investment Date *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {dateText(inv.investmentDate || inv.createdAt)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Project *</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(project.title)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Project Type</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(project.projectType)}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Profit</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {profitText}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Duration</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(project.duration)} months
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Investment By</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {show(doc.investmentBy, "Self")}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Attached Document</p>
                <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                  {supportingDocumentUrl ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-gray-800 break-all">
                        {supportingDocumentName}
                      </span>
                      <a
                        href={supportingDocumentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        View
                      </a>
                      <a
                        href={supportingDocumentUrl}
                        download={supportingDocumentName}
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        Download
                      </a>
                    </div>
                  ) : (
                    <span className="text-gray-500 italic">
                      No document attached
                    </span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Payment Reference</p>
                <div className="border border-gray-300 p-5 bg-blue-50 rounded">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Payment Method *
                      </p>
                      <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                        {show(doc.paymentMethod)}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Transaction ID *
                      </p>
                      <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                        {show(doc.transactionId)}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">
                        Sender Account Number *
                      </p>
                      <div className="border border-gray-300 p-3 bg-white min-h-[42px]">
                        {show(senderAccountNumber)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-bold text-blue-800 mb-6 pb-2 border-b border-blue-100">
              5. Disclaimer
            </h3>
            <div className="border border-gray-300 bg-gray-50 p-4 rounded">
              <div className="flex items-start gap-3">
                <span className="text-xl">
                  {doc.disclaimerAccepted ? "\u2611" : "\u2610"}
                </span>
                <span className="text-gray-800">
                  I confirm that the above information is true.
                </span>
              </div>
            </div>
          </section>

          <section className="mt-12 pt-8 border-t border-gray-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-sm font-semibold mb-2">
                  Applicant Signature:
                </p>
                <div className="py-2">
                  {hasSignatureImage ? (
                    <a
                      href={signatureUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block"
                    >
                      <img
                        src={signatureUrl}
                        alt="Applicant signature"
                        className="h-16 w-44 rounded object-contain border border-blue-100 bg-white"
                      />
                    </a>
                  ) : hasSignatureText ? (
                    <span>{signatureUrl}</span>
                  ) : (
                    <span className="text-gray-500 italic">
                      No signature image uploaded
                    </span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Date:</p>
                <div className="py-2">
                  {dateText(doc.signedAt || inv.createdAt)}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="border-t border-gray-300 pt-6 pb-6 text-center bg-gray-50">
          <div className="text-base mb-2">
            <span className="font-bold text-gray-800">APYZ VENTURE</span>
          </div>
          <div className="text-xs text-gray-500">
            Copyright {new Date().getFullYear()} Apyz Venture. All rights
            reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
