'use server';

import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import Project from '@/models/Project';
import ProfitDisbursementList from '@/models/ProfitDisbursementList';
import InvestmentDisbursementList from '@/models/InvestmentDisbursementList';
import TransactionLog from '@/models/TransactionLog';
import User from '@/models/User';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { ensureProfitDisbursementCyclesForInvestment } from '@/lib/profit-disbursement-list';
import { ensureInvestmentDisbursementCyclesForInvestment } from '@/lib/investment-disbursement-list';

export async function getInvestments({ page = 1, limit = 10, status = '', projectId = '' } = {}) {
  await dbConnect();
  const query = {};
  if (status) query.status = status;
  if (projectId) query.project = projectId;
  const skip = (page - 1) * limit;
  const [investments, total] = await Promise.all([
    Investment.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('investor', 'name email phone')
      .populate('project', 'title projectType'),
    Investment.countDocuments(query),
  ]);
  return { investments: JSON.parse(JSON.stringify(investments)), total, pages: Math.ceil(total / limit) };
}

export async function getInvestment(id) {
  await dbConnect();
  const investment = await Investment.findById(id)
    .populate('investor', 'name email phone address')
    .populate('project', 'title projectType profitPercent duration profitDisbursementCycle targetAmount collectedAmount');
  if (!investment) return null;
  return JSON.parse(JSON.stringify(investment));
}

export async function approveInvestment(id) {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  const investment = await Investment.findById(id).populate('project');
  if (!investment) return { error: 'Investment not found' };
  if (investment.status !== 'Pending') return { error: 'Already processed' };

  investment.status = 'Approved';
  investment.approvedAt = new Date();
  await investment.save();

  // Generate profit cycle schedule at approval time (idempotent).
  await ensureProfitDisbursementCyclesForInvestment(investment._id);
  // Generate investment return cycle schedule at approval time (idempotent).
  await ensureInvestmentDisbursementCyclesForInvestment(investment._id);

  // Update project collected amount
  await Project.findByIdAndUpdate(investment.project._id, {
    $inc: { collectedAmount: investment.amount },
  });

  // Log
  await TransactionLog.create({
    type: 'InvestmentApproved',
    referenceId: investment._id,
    investor: investment.investor,
    project: investment.project._id,
    amount: investment.amount,
    description: `Investment of ${investment.amount} approved`,
    performedBy: session.user.id,
  });

  revalidatePath('/admin/investments');
  return { success: true };
}

export async function rejectInvestment(id, reason = '') {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };
  const message = String(reason || '').trim();
  if (!message) return { error: 'Rejection comment is required' };
  await dbConnect();
  const investment = await Investment.findById(id);
  if (!investment) return { error: 'Investment not found' };
  investment.status = 'Rejected';
  investment.rejectedAt = new Date();
  investment.rejectionReason = message;
  await investment.save();

  await TransactionLog.create({
    type: 'InvestmentRejected',
    referenceId: investment._id,
    investor: investment.investor,
    project: investment.project,
    amount: investment.amount,
    description: `Investment rejected${reason ? ': ' + reason : ''}`,
    performedBy: session.user.id,
  });

  revalidatePath('/admin/investments');
  return { success: true };
}

function normalizeNominees(value) {
  const nominees = Array.isArray(value) ? value : [];
  return nominees.map((nominee) => ({
    name: String(nominee?.name || '').trim(),
    relation: String(nominee?.relation || '').trim(),
    nidOrPassport: String(nominee?.nidOrPassport || '').trim(),
    phone: String(nominee?.phone || '').trim(),
    address: String(nominee?.address || '').trim(),
    photoUrl: String(nominee?.photoUrl || '').trim(),
    bankDetails: {
      bankName: String(nominee?.bankName || '').trim(),
      accountName: String(nominee?.accountName || '').trim(),
      accountNumber: String(nominee?.accountNumber || '').trim(),
      branch: String(nominee?.branch || '').trim(),
      routingNumber: String(nominee?.routingNumber || '').trim(),
    },
  }));
}

function buildInvestmentDocumentFromClient(documentData) {
  const data = documentData || {};

  return {
    fullName: String(data.fullName || '').trim(),
    nidOrPassport: String(data.nidOrPassport || '').trim(),
    address: String(data.address || '').trim(),
    phone: String(data.phone || '').trim(),
    alternatePhone: String(data.alternatePhone || '').trim(),
    applicantPhotoUrl: String(data.applicantPhotoUrl || '').trim(),
    bankDetails: {
      bankName: String(data.bankName || '').trim(),
      accountName: String(data.accountName || '').trim(),
      accountNumber: String(data.accountNumber || '').trim(),
      branch: String(data.branch || '').trim(),
      routingNumber: String(data.routingNumber || '').trim(),
    },
    nominees: normalizeNominees(data.nominees),
    investmentBy: String(data.investmentBy || 'Self').trim() || 'Self',
    paymentMethod: String(data.paymentMethod || '').trim(),
    transactionId: String(data.transactionId || '').trim(),
    senderAccountNumber: String(data.senderAccountNumber || '').trim(),
    supportingDocumentUrl: String(data.supportingDocumentUrl || '').trim(),
    supportingDocumentName: String(data.supportingDocumentName || '').trim(),
    disclaimerAccepted: Boolean(data.disclaimerAccepted),
    signatureName: String(data.signatureName || data.signatureImageUrl || '').trim(),
    signatureImageUrl: String(data.signatureImageUrl || '').trim(),
    signedAt: new Date(),
  };
}

function sanitizeNomineesFromDocumentData(documentData) {
  const nominees = Array.isArray(documentData?.nominees)
    ? documentData.nominees
    : (documentData?.nominee ? [documentData.nominee] : []);

  return nominees.map((nominee) => ({
    name: String(nominee?.name || '').trim(),
    relation: String(nominee?.relation || '').trim(),
    nidOrPassport: String(nominee?.nidOrPassport || '').trim(),
    phone: String(nominee?.phone || '').trim(),
    address: String(nominee?.address || '').trim(),
    photoUrl: String(nominee?.photoUrl || '').trim(),
    bankName: String(nominee?.bankName || '').trim(),
    accountName: String(nominee?.accountName || '').trim(),
    accountNumber: String(nominee?.accountNumber || '').trim(),
    branch: String(nominee?.branch || '').trim(),
    routingNumber: String(nominee?.routingNumber || '').trim(),
  }));
}

function validateInvestmentDocumentInput(documentData) {
  const requiredTopFields = [
    'fullName',
    'nidOrPassport',
    'address',
    'phone',
    'applicantPhotoUrl',
    'bankName',
    'accountName',
    'accountNumber',
    'branch',
    'routingNumber',
    'paymentMethod',
    'transactionId',
    'senderAccountNumber',
    'investmentDate',
  ];

  for (const field of requiredTopFields) {
    if (!String(documentData?.[field] || '').trim()) {
      return { error: `Missing required field: ${field}` };
    }
  }

  if (!documentData?.disclaimerAccepted) {
    return { error: 'You must accept the disclaimer to submit' };
  }

  const nominees = sanitizeNomineesFromDocumentData(documentData);
  if (!nominees.length) {
    return { error: 'At least one nominee is required' };
  }

  const requiredNomineeFields = [
    'name',
    'relation',
    'nidOrPassport',
    'phone',
    'address',
    'photoUrl',
    'bankName',
    'accountName',
    'accountNumber',
    'branch',
    'routingNumber',
  ];

  for (let i = 0; i < nominees.length; i += 1) {
    const nominee = nominees[i];
    for (const field of requiredNomineeFields) {
      if (!String(nominee?.[field] || '').trim()) {
        return { error: `Missing nominee ${i + 1} field: ${field}` };
      }
    }
  }

  return { nominees };
}

function parseInvestmentDateInput(value) {
  const raw = String(value || '').trim();
  if (!raw) return { error: 'Investment date is required' };

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T00:00:00.000Z`)
    : new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    return { error: 'Invalid investment date' };
  }

  return { value: parsed };
}

function calculateAmountFromCartItem(item, project) {
  const rawAmount = Number(item?.amount || 0);
  const quantity = Number(item?.quantity || 0);
  const sharePrice = Number(project?.minInvestment || 0);
  let amount = 0;

  if (Number.isFinite(rawAmount) && rawAmount > 0) {
    amount = rawAmount;
  } else {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { error: `Invalid share quantity for ${project?.title || 'this project'}` };
    }
    amount = quantity * sharePrice;
  }

  if (!Number.isFinite(amount) || amount < sharePrice) {
    return { error: `Amount for ${project?.title || 'this project'} must be at least ${project?.minInvestment}` };
  }

  return { amount };
}

async function hasLockedDisbursementRows(investmentId) {
  const [profitLocked, investmentLocked] = await Promise.all([
    ProfitDisbursementList.exists({
      investmentId,
      status: { $in: ['pending_admin_approval', 'PendingAdminApproval', 'Disbursed'] },
    }),
    InvestmentDisbursementList.exists({
      investmentId,
      status: { $in: ['pending_admin_approval', 'PendingAdminApproval', 'Disbursed'] },
    }),
  ]);

  return Boolean(profitLocked || investmentLocked);
}

async function adjustProjectCollectedAmount(projectId, delta) {
  if (!projectId || !Number.isFinite(Number(delta)) || Number(delta) === 0) return;
  const project = await Project.findById(projectId).select('collectedAmount');
  if (!project) return;
  const nextAmount = Math.max(0, Number(project.collectedAmount || 0) + Number(delta));
  project.collectedAmount = nextAmount;
  await project.save();
}

export async function deleteRejectedInvestment(id) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  const investment = await Investment.findById(id).select('status');
  if (!investment) return { error: 'Investment not found' };
  if (investment.status !== 'Rejected') return { error: 'Only rejected investments can be deleted' };

  await Investment.deleteOne({ _id: id });
  revalidatePath('/admin/investments');
  return { success: true };
}

export async function deleteInvestmentByAdmin(id) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  const investment = await Investment.findById(id).select('status amount project');
  if (!investment) return { error: 'Investment not found' };

  if (investment.status === 'Approved') {
    const locked = await hasLockedDisbursementRows(investment._id);
    if (locked) {
      return {
        error: 'Cannot delete this approved investment because disbursement approval/payment has already started.',
      };
    }
    await adjustProjectCollectedAmount(investment.project, -Number(investment.amount || 0));
  }

  await Promise.all([
    ProfitDisbursementList.deleteMany({ investmentId: investment._id }),
    InvestmentDisbursementList.deleteMany({ investmentId: investment._id }),
    Investment.deleteOne({ _id: investment._id }),
  ]);

  revalidatePath('/admin/investments');
  revalidatePath(`/admin/investments/${investment._id}`);
  return { success: true };
}

export async function resubmitRejectedInvestment(payload) {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') return { error: 'Unauthorized' };

  const investmentId = String(payload?.investmentId || '').trim();
  const quantity = Number(payload?.quantity || 0);
  const documentData = payload?.documentData || {};

  if (!investmentId) return { error: 'Investment id is required' };
  if (!Number.isInteger(quantity) || quantity < 1) return { error: 'Quantity must be at least 1' };

  await dbConnect();
  const investment = await Investment.findById(investmentId).populate('project', 'minInvestment status');
  if (!investment) return { error: 'Investment not found' };
  if (String(investment.investor) !== String(session.user.id)) return { error: 'Unauthorized' };
  if (investment.status !== 'Rejected') return { error: 'Only rejected applications can be edited and resubmitted' };
  if (!investment.project) return { error: 'Project not found for this investment' };
  if (String(investment.project.status || '') !== 'Active') return { error: 'This project is not active' };

  const sharePrice = Number(investment.project.minInvestment || 0);
  const amount = sharePrice * quantity;
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Invalid investment amount' };

  const investmentDocument = buildInvestmentDocumentFromClient(documentData);

  if (!investmentDocument.disclaimerAccepted) return { error: 'Disclaimer must be accepted' };
  if (!investmentDocument.applicantPhotoUrl) return { error: 'Applicant photo is required' };
  if (!investmentDocument.transactionId) return { error: 'Transaction ID is required' };
  if (!investmentDocument.senderAccountNumber) return { error: 'Sender account number is required' };
  if (!investmentDocument.paymentMethod) return { error: 'Payment method is required' };

  if (!investmentDocument.fullName || !investmentDocument.phone || !investmentDocument.address || !investmentDocument.nidOrPassport) {
    return { error: 'Full name, phone, address, and NID/Passport are required' };
  }

  if (!investmentDocument.bankDetails?.bankName || !investmentDocument.bankDetails?.accountName || !investmentDocument.bankDetails?.accountNumber) {
    return { error: 'Bank name, account name, and account number are required' };
  }

  const nominees = Array.isArray(investmentDocument.nominees) ? investmentDocument.nominees : [];
  if (!nominees.length) return { error: 'At least one nominee is required' };
  for (let i = 0; i < nominees.length; i += 1) {
    const n = nominees[i];
    const required = [n.name, n.relation, n.nidOrPassport, n.phone, n.address, n.photoUrl, n.bankDetails?.bankName, n.bankDetails?.accountName, n.bankDetails?.accountNumber];
    if (required.some((v) => !String(v || '').trim())) {
      return { error: `Please complete all required fields for nominee ${i + 1}` };
    }
  }

  investment.amount = amount;
  investment.investmentDocument = investmentDocument;
  investment.status = 'Pending';
  investment.approvedAt = null;
  investment.rejectedAt = null;
  investment.rejectionReason = '';
  await investment.save();

  await TransactionLog.create({
    type: 'InvestmentCreated',
    referenceId: investment._id,
    investor: investment.investor,
    project: investment.project?._id || investment.project,
    amount: investment.amount,
    description: 'Investor resubmitted a rejected application',
    performedBy: session.user.id,
  });

  revalidatePath('/investor/dashboard');
  revalidatePath('/admin/investments');
  return { success: true };
}

export async function createInvestment(formData) {
  const session = await auth();
  if (!session) return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const investment = await Investment.create({
      investor: formData.get('investorId') || session.user.id,
      project: formData.get('projectId'),
      amount: Number(formData.get('amount')),
    });
    revalidatePath('/admin/investments');
    return { success: true, id: investment._id.toString() };
  } catch (err) {
    return { error: err.message };
  }
}

export async function submitAdminInvestment(payload) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    const investorId = String(payload?.investorId || '').trim();
    if (!investorId) return { error: 'Investor is required' };

    const investor = await User.findById(investorId).select('name role isActive');
    if (!investor || investor.role !== 'Investor' || !investor.isActive) {
      return { error: 'Investor not found' };
    }

    const cartItems = Array.isArray(payload?.cartItems) ? payload.cartItems : [];
    if (!cartItems.length) return { error: 'Project cart is empty' };

    const documentData = payload?.documentData || {};
    const requiredTopFields = [
      'fullName',
      'nidOrPassport',
      'address',
      'phone',
      'applicantPhotoUrl',
      'bankName',
      'accountName',
      'accountNumber',
      'branch',
      'routingNumber',
      'paymentMethod',
      'transactionId',
      'senderAccountNumber',
      'investmentDate',
    ];

    for (const field of requiredTopFields) {
      if (!String(documentData[field] || '').trim()) {
        return { error: `Missing required field: ${field}` };
      }
    }

    if (!documentData.disclaimerAccepted) {
      return { error: 'You must accept the disclaimer to submit' };
    }

    const parsedInvestmentDate = parseInvestmentDateInput(documentData.investmentDate);
    if (parsedInvestmentDate.error) return { error: parsedInvestmentDate.error };
    const investmentDate = parsedInvestmentDate.value;

    const nominees = Array.isArray(documentData.nominees)
      ? documentData.nominees
      : (documentData.nominee ? [documentData.nominee] : []);
    if (!nominees.length) {
      return { error: 'At least one nominee is required' };
    }
    const requiredNomineeFields = [
      'name',
      'relation',
      'nidOrPassport',
      'phone',
      'address',
      'photoUrl',
      'bankName',
      'accountName',
      'accountNumber',
      'branch',
      'routingNumber',
    ];
    for (let i = 0; i < nominees.length; i++) {
      const nominee = nominees[i] || {};
      for (const field of requiredNomineeFields) {
        if (!String(nominee[field] || '').trim()) {
          return { error: `Missing nominee ${i + 1} field: ${field}` };
        }
      }
    }

    const projectIds = cartItems.map((item) => String(item.projectId || '')).filter(Boolean);
    const projects = await Project.find({ _id: { $in: projectIds }, status: 'Active' })
      .select('title minInvestment targetAmount collectedAmount status');
    const projectMap = new Map(projects.map((project) => [project._id.toString(), project]));

    if (projectMap.size !== projectIds.length) {
      return { error: 'One or more projects are no longer available for investment' };
    }

    const newRows = [];
    const rawDocPatchByProjectId = new Map();
    for (const item of cartItems) {
      const projectId = String(item.projectId || '');
      const rawAmount = Number(item.amount || 0);
      const quantity = Number(item.quantity || 0);
      const project = projectMap.get(projectId);
      if (!project) return { error: 'Invalid project in cart' };

      const sharePrice = Number(project.minInvestment || 0);
      let amount = 0;
      if (Number.isFinite(rawAmount) && rawAmount > 0) {
        amount = rawAmount;
      } else {
        if (!Number.isInteger(quantity) || quantity < 1) {
          return { error: `Invalid share quantity for ${project.title}` };
        }
        amount = quantity * sharePrice;
      }

      if (!Number.isFinite(amount) || amount < sharePrice) {
        return { error: `Amount for ${project.title} must be at least ${project.minInvestment}` };
      }

      const investmentDocument = {
        fullName: String(documentData.fullName || '').trim(),
        nidOrPassport: String(documentData.nidOrPassport || '').trim(),
        address: String(documentData.address || '').trim(),
        phone: String(documentData.phone || '').trim(),
        alternatePhone: String(documentData.alternatePhone || '').trim(),
        applicantPhotoUrl: String(documentData.applicantPhotoUrl || '').trim(),
        bankDetails: {
          bankName: String(documentData.bankName || '').trim(),
          accountName: String(documentData.accountName || '').trim(),
          accountNumber: String(documentData.accountNumber || '').trim(),
          branch: String(documentData.branch || '').trim(),
          routingNumber: String(documentData.routingNumber || '').trim(),
        },
        nominees: nominees.map((nominee) => ({
          name: String(nominee.name || '').trim(),
          relation: String(nominee.relation || '').trim(),
          nidOrPassport: String(nominee.nidOrPassport || '').trim(),
          phone: String(nominee.phone || '').trim(),
          address: String(nominee.address || '').trim(),
          photoUrl: String(nominee.photoUrl || '').trim(),
          bankDetails: {
            bankName: String(nominee.bankName || '').trim(),
            accountName: String(nominee.accountName || '').trim(),
            accountNumber: String(nominee.accountNumber || '').trim(),
            branch: String(nominee.branch || '').trim(),
            routingNumber: String(nominee.routingNumber || '').trim(),
          },
        })),
        investmentBy: String(documentData.investmentBy || 'Self').trim(),
        paymentMethod: String(documentData.paymentMethod || '').trim(),
        transactionId: String(documentData.transactionId || '').trim(),
        senderAccountNumber: String(documentData.senderAccountNumber || '').trim(),
        supportingDocumentUrl: String(documentData.supportingDocumentUrl || '').trim(),
        supportingDocumentName: String(documentData.supportingDocumentName || '').trim(),
        disclaimerAccepted: Boolean(documentData.disclaimerAccepted),
        signatureName: String(documentData.signatureName || documentData.signatureImageUrl || '').trim(),
        signatureImageUrl: String(documentData.signatureImageUrl || '').trim(),
        signedAt: new Date(),
      };

      const createdAtNow = new Date();
      newRows.push({
        investor: investorId,
        project: projectId,
        amount,
        investmentDate,
        createdAt: createdAtNow,
        updatedAt: createdAtNow,
        investmentDocument,
      });
      rawDocPatchByProjectId.set(projectId, investmentDocument);
    }

    const created = await Investment.insertMany(newRows);

    try {
      if (created.length) {
        await Investment.collection.bulkWrite(
          created.map((item) => ({
            updateOne: {
              filter: { _id: item._id },
              update: {
                $set: {
                  'investmentDocument.senderAccountNumber': String(rawDocPatchByProjectId.get(String(item.project))?.senderAccountNumber || ''),
                  'investmentDocument.supportingDocumentUrl': String(rawDocPatchByProjectId.get(String(item.project))?.supportingDocumentUrl || ''),
                  'investmentDocument.supportingDocumentName': String(rawDocPatchByProjectId.get(String(item.project))?.supportingDocumentName || ''),
                  'investmentDocument.signatureImageUrl': String(rawDocPatchByProjectId.get(String(item.project))?.signatureImageUrl || ''),
                  'investmentDocument.signatureName': String(rawDocPatchByProjectId.get(String(item.project))?.signatureName || ''),
                },
              },
            },
          }))
        );
      }
    } catch (patchErr) {
      console.error('Post-insert patch failed for investmentDocument fields:', patchErr);
    }

    try {
      const now = new Date();
      await TransactionLog.collection.insertMany(created.map((item) => ({
        type: 'InvestmentCreated',
        referenceId: item._id,
        investor: item.investor,
        project: item.project,
        amount: item.amount,
        description: `Admin created investment request: ${item.amount}`,
        performedBy: session.user.id,
        createdAt: now,
        updatedAt: now,
      })));
    } catch (logErr) {
      console.error('TransactionLog insert failed for InvestmentCreated:', logErr);
    }

    revalidatePath('/investor/dashboard');
    revalidatePath('/investor/investment-projects');
    revalidatePath('/admin/investments');

    return {
      success: true,
      count: created.length,
      ids: created.map((item) => item._id.toString()),
    };
  } catch (err) {
    return { error: err.message };
  }
}

export async function updateAdminInvestment(payload) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    const investmentId = String(payload?.investmentId || '').trim();
    if (!investmentId) return { error: 'Investment id is required' };

    const investment = await Investment.findById(investmentId)
      .select('status amount project investor approvedAt rejectedAt rejectionReason investmentDocument');
    if (!investment) return { error: 'Investment not found' };

    const investorId = String(payload?.investorId || investment.investor || '').trim();
    if (!investorId) return { error: 'Investor is required' };

    const investor = await User.findById(investorId).select('role isActive');
    if (!investor || investor.role !== 'Investor' || !investor.isActive) {
      return { error: 'Investor not found' };
    }

    const cartItems = Array.isArray(payload?.cartItems) ? payload.cartItems : [];
    if (!cartItems.length) return { error: 'Project cart is empty' };
    const item = cartItems[0] || {};

    const projectId = String(item?.projectId || '').trim();
    if (!projectId) return { error: 'Project is required' };

    const project = await Project.findById(projectId)
      .select('title minInvestment status');
    if (!project) return { error: 'Project not found' };
    if (String(project.status || '') !== 'Active' && String(project._id) !== String(investment.project)) {
      return { error: 'Selected project is not active' };
    }

    const amountInfo = calculateAmountFromCartItem(item, project);
    if (amountInfo.error) return { error: amountInfo.error };
    const amount = Number(amountInfo.amount || 0);

    const documentData = payload?.documentData || {};
    const validation = validateInvestmentDocumentInput(documentData);
    if (validation.error) return { error: validation.error };
    const parsedInvestmentDate = parseInvestmentDateInput(documentData.investmentDate);
    if (parsedInvestmentDate.error) return { error: parsedInvestmentDate.error };
    const investmentDate = parsedInvestmentDate.value;

    const investmentDocument = buildInvestmentDocumentFromClient({
      ...documentData,
      nominees: validation.nominees,
    });

    const previousStatus = String(investment.status || 'Pending');
    const previousProjectId = String(investment.project || '');
    const previousAmount = Number(investment.amount || 0);
    const nextProjectId = String(project._id);
    const shouldMoveApprovedAmount = previousStatus === 'Approved'
      && (previousProjectId !== nextProjectId || previousAmount !== amount);

    if (previousStatus === 'Approved') {
      const locked = await hasLockedDisbursementRows(investment._id);
      if (locked) {
        return {
          error: 'Cannot edit this approved investment because disbursement approval/payment has already started.',
        };
      }
    }

    if (shouldMoveApprovedAmount) {
      await adjustProjectCollectedAmount(previousProjectId, -previousAmount);
      await adjustProjectCollectedAmount(nextProjectId, amount);
    }

    investment.investor = investorId;
    investment.project = nextProjectId;
    investment.amount = amount;
    investment.investmentDate = investmentDate;
    investment.investmentDocument = investmentDocument;

    if (previousStatus === 'Rejected') {
      investment.status = 'Pending';
      investment.rejectedAt = null;
      investment.rejectionReason = '';
      investment.approvedAt = null;
    }

    await investment.save();

    await Promise.all([
      ProfitDisbursementList.deleteMany({ investmentId: investment._id }),
      InvestmentDisbursementList.deleteMany({ investmentId: investment._id }),
    ]);

    if (String(investment.status) === 'Approved') {
      await ensureProfitDisbursementCyclesForInvestment(investment._id);
      await ensureInvestmentDisbursementCyclesForInvestment(investment._id);
    }

    await TransactionLog.create({
      type: 'InvestmentCreated',
      referenceId: investment._id,
      investor: investment.investor,
      project: investment.project,
      amount: investment.amount,
      description: 'Admin updated investment request',
      performedBy: session.user.id,
    });

    revalidatePath('/admin/investments');
    revalidatePath(`/admin/investments/${investment._id}`);
    revalidatePath('/investor/dashboard');

    return { success: true, id: String(investment._id) };
  } catch (err) {
    return { error: err.message };
  }
}

export async function submitInvestorCheckout(payload) {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    const cartItems = Array.isArray(payload?.cartItems) ? payload.cartItems : [];
    if (!cartItems.length) return { error: 'Project cart is empty' };

    const documentData = payload?.documentData || {};
    const requiredTopFields = [
      'fullName',
      'nidOrPassport',
      'address',
      'phone',
      'applicantPhotoUrl',
      'bankName',
      'accountName',
      'accountNumber',
      'branch',
      'routingNumber',
      'paymentMethod',
      'transactionId',
      'senderAccountNumber',
    ];

    for (const field of requiredTopFields) {
      if (!String(documentData[field] || '').trim()) {
        return { error: `Missing required field: ${field}` };
      }
    }

    if (!documentData.disclaimerAccepted) {
      return { error: 'You must accept the disclaimer to submit' };
    }

    const nominees = Array.isArray(documentData.nominees)
      ? documentData.nominees
      : (documentData.nominee ? [documentData.nominee] : []);
    if (!nominees.length) {
      return { error: 'At least one nominee is required' };
    }
    const requiredNomineeFields = [
      'name',
      'relation',
      'nidOrPassport',
      'phone',
      'address',
      'photoUrl',
      'bankName',
      'accountName',
      'accountNumber',
      'branch',
      'routingNumber',
    ];
    for (let i = 0; i < nominees.length; i++) {
      const nominee = nominees[i] || {};
      for (const field of requiredNomineeFields) {
        if (!String(nominee[field] || '').trim()) {
          return { error: `Missing nominee ${i + 1} field: ${field}` };
        }
      }
    }

    const projectIds = cartItems.map((item) => String(item.projectId || '')).filter(Boolean);
    const projects = await Project.find({ _id: { $in: projectIds }, status: 'Active' })
      .select('title minInvestment targetAmount collectedAmount status');
    const projectMap = new Map(projects.map((project) => [project._id.toString(), project]));

    if (projectMap.size !== projectIds.length) {
      return { error: 'One or more projects are no longer available for investment' };
    }

    const newRows = [];
    const rawDocPatchByProjectId = new Map();
    for (const item of cartItems) {
      const projectId = String(item.projectId || '');
      const rawAmount = Number(item.amount || 0);
      const quantity = Number(item.quantity || 0);
      const project = projectMap.get(projectId);
      if (!project) return { error: 'Invalid project in cart' };

      const sharePrice = Number(project.minInvestment || 0);
      let amount = 0;
      if (Number.isFinite(rawAmount) && rawAmount > 0) {
        amount = rawAmount;
      } else {
        if (!Number.isInteger(quantity) || quantity < 1) {
          return { error: `Invalid share quantity for ${project.title}` };
        }
        amount = quantity * sharePrice;
      }

      if (!Number.isFinite(amount) || amount < sharePrice) {
        return { error: `Amount for ${project.title} must be at least ${project.minInvestment}` };
      }

      const investmentDocument = {
        fullName: String(documentData.fullName || '').trim(),
        nidOrPassport: String(documentData.nidOrPassport || '').trim(),
        address: String(documentData.address || '').trim(),
        phone: String(documentData.phone || '').trim(),
        alternatePhone: String(documentData.alternatePhone || '').trim(),
        applicantPhotoUrl: String(documentData.applicantPhotoUrl || '').trim(),
        bankDetails: {
          bankName: String(documentData.bankName || '').trim(),
          accountName: String(documentData.accountName || '').trim(),
          accountNumber: String(documentData.accountNumber || '').trim(),
          branch: String(documentData.branch || '').trim(),
          routingNumber: String(documentData.routingNumber || '').trim(),
        },
        nominees: nominees.map((nominee) => ({
          name: String(nominee.name || '').trim(),
          relation: String(nominee.relation || '').trim(),
          nidOrPassport: String(nominee.nidOrPassport || '').trim(),
          phone: String(nominee.phone || '').trim(),
          address: String(nominee.address || '').trim(),
          photoUrl: String(nominee.photoUrl || '').trim(),
          bankDetails: {
            bankName: String(nominee.bankName || '').trim(),
            accountName: String(nominee.accountName || '').trim(),
            accountNumber: String(nominee.accountNumber || '').trim(),
            branch: String(nominee.branch || '').trim(),
            routingNumber: String(nominee.routingNumber || '').trim(),
          },
        })),
        investmentBy: String(documentData.investmentBy || 'Self').trim(),
        paymentMethod: String(documentData.paymentMethod || '').trim(),
        transactionId: String(documentData.transactionId || '').trim(),
        senderAccountNumber: String(documentData.senderAccountNumber || '').trim(),
        supportingDocumentUrl: String(documentData.supportingDocumentUrl || '').trim(),
        supportingDocumentName: String(documentData.supportingDocumentName || '').trim(),
        disclaimerAccepted: Boolean(documentData.disclaimerAccepted),
        signatureName: String(documentData.signatureName || documentData.signatureImageUrl || '').trim(),
        signatureImageUrl: String(documentData.signatureImageUrl || '').trim(),
        signedAt: new Date(),
      };

      newRows.push({
        investor: session.user.id,
        project: projectId,
        amount,
        investmentDocument,
      });
      rawDocPatchByProjectId.set(projectId, investmentDocument);
    }

    const created = await Investment.insertMany(newRows);

    // Ensure newly-added nested fields persist even if a stale model schema is cached in dev.
    try {
      if (created.length) {
        await Investment.collection.bulkWrite(
          created.map((item) => ({
            updateOne: {
              filter: { _id: item._id },
              update: {
                $set: {
                  'investmentDocument.senderAccountNumber': String(rawDocPatchByProjectId.get(String(item.project))?.senderAccountNumber || ''),
                  'investmentDocument.supportingDocumentUrl': String(rawDocPatchByProjectId.get(String(item.project))?.supportingDocumentUrl || ''),
                  'investmentDocument.supportingDocumentName': String(rawDocPatchByProjectId.get(String(item.project))?.supportingDocumentName || ''),
                  'investmentDocument.signatureImageUrl': String(rawDocPatchByProjectId.get(String(item.project))?.signatureImageUrl || ''),
                  'investmentDocument.signatureName': String(rawDocPatchByProjectId.get(String(item.project))?.signatureName || ''),
                },
              },
            },
          }))
        );
      }
    } catch (patchErr) {
      console.error('Post-insert patch failed for investmentDocument fields:', patchErr);
    }

    try {
      const now = new Date();
      await TransactionLog.collection.insertMany(created.map((item) => ({
        type: 'InvestmentCreated',
        referenceId: item._id,
        investor: item.investor,
        project: item.project,
        amount: item.amount,
        description: `Investor submitted investment request: ${item.amount}`,
        performedBy: session.user.id,
        createdAt: now,
        updatedAt: now,
      })));
    } catch (logErr) {
      console.error('TransactionLog insert failed for InvestmentCreated:', logErr);
    }

    revalidatePath('/investor/dashboard');
    revalidatePath('/investor/investment-projects');
    revalidatePath('/admin/investments');

    return {
      success: true,
      count: created.length,
      ids: created.map((item) => item._id.toString()),
    };
  } catch (err) {
    return { error: err.message };
  }
}
