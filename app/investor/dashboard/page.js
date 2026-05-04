import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/db";
import Investment from "@/models/Investment";
import Project from "@/models/Project";
import ProfitDisbursementList from "@/models/ProfitDisbursementList";
import InvestmentDisbursementList from "@/models/InvestmentDisbursementList";
import Link from "next/link";
import Icon from "@/components/Icon";

function displayDisbursementStatus(status) {
  if (status === "Disbursed") return "Paid";
  if (status === "pending_admin_approval" || status === "PendingAdminApproval")
    return "Pending Admin Approval";
  return status || "Pending";
}

export default async function InvestorDashboard() {
  const session = await auth();
  if (!session || session.user.role !== "Investor") redirect("/login");

  await dbConnect();
  const investorId = session.user.id;

  const [investments, profitRecords, investmentReturns, activeProjects] = await Promise.all([
    Investment.find({ investor: investorId }).populate(
      "project",
      "title projectType profitPercent duration profitDisbursementCycle status collectedAmount targetAmount",
    ),
    ProfitDisbursementList.find({ investorId: investorId })
      .populate("projectId", "title projectType")
      .sort({ cycleEndDate: -1, createdAt: -1 })
      .limit(50),
    InvestmentDisbursementList.find({ investorId: investorId })
      .populate("projectId", "title")
      .sort({ cycleEndDate: -1, createdAt: -1 })
      .limit(20),
    Project.find({ status: "Active" }).select("targetAmount collectedAmount"),
  ]);

  const hasInvestableProjects = activeProjects.some((project) => {
    const target = Number(project.targetAmount || 0);
    const raised = Number(project.collectedAmount || 0);
    return target > 0 && raised < target;
  });

  const totalInvested = investments
    .filter((item) => item.status === "Approved")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalProfit = profitRecords
    .filter((item) => item.status === "Disbursed")
    .reduce(
      (sum, item) =>
        sum + Number(item.actualProfitOrLoss ?? item.expectedProfit ?? 0),
      0,
    );
  const pendingProfit = profitRecords
    .filter(
      (item) =>
        item.status === "Pending" ||
        item.status === "Calculated" ||
        item.status === "pending_admin_approval" ||
        item.status === "PendingAdminApproval",
    )
    .reduce(
      (sum, item) =>
        sum + Number(item.actualProfitOrLoss ?? item.expectedProfit ?? 0),
      0,
    );
  const investmentReturn = investmentReturns
    .filter((item) => item.status === "Disbursed")
    .reduce((sum, item) => sum + Number(item.disbursementAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">
            Investor Dashboard
          </h1>
          <p className="text-sm text-blue-400 mt-1">
            Welcome back, {session.user.name}
          </p>
          {hasInvestableProjects ? (
            <div className="mt-3">
              <Link href="/investor/investment-projects" className="btn-primary">
                <Icon className="fas fa-plus-circle"></Icon> Add New Investment
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="stat-card">
          <p className="stat-label">Total Invested</p>
          <p className="stat-value">৳{totalInvested.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Investment Return</p>
          <p className="stat-value text-green-600">
            ৳{investmentReturn.toLocaleString()}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Profit Received</p>
          <p className="stat-value text-green-600">
            ৳{totalProfit.toLocaleString()}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pending Profit</p>
          <p className="stat-value text-amber-500">
            ৳{pendingProfit.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="font-semibold text-[#1a304c]">My Investments</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investments.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-8">
                    No investments yet
                  </td>
                </tr>
              )}
              {investments.map((inv) => (
                <tr key={inv._id}>
                  <td className="font-medium">{inv.project?.title}</td>
                  <td>{inv.project?.projectType}</td>
                  <td className="font-bold text-blue-700">
                    ৳{Number(inv.amount || 0).toLocaleString()}
                  </td>
                  <td>
                    <span
                      className={`badge badge-${inv.status?.toLowerCase()}`}
                    >
                      {inv.status}
                    </span>
                    {inv.status === "Rejected" && inv.rejectionReason ? (
                      <div className="mt-1 text-xs text-red-600">
                        {inv.rejectionReason}
                      </div>
                    ) : null}
                  </td>
                  <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
                  <td>
                    {inv.status === "Rejected" ? (
                      <Link
                        href={`/investor/investments/${inv._id}/edit`}
                        className="action-btn action-edit"
                      >
                        <Icon className="fas fa-edit"></Icon> Edit &amp; Reapply
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="font-semibold text-[#1a304c]">
            Profit Disbursement History
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Cycle</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            {/* <tbody>
              {profitRecords.length === 0 && <tr><td colSpan={5} className="text-center text-gray-400 py-8">No profit records yet</td></tr>}
              {profitRecords.map((item) => (
                <tr key={item._id}>
                  <td>{item.projectId?.title || '-'}</td>
                  <td>#{Number(item.cycleNumber || 1)}</td>
                  <td className={Number(item.actualProfitOrLoss ?? item.expectedProfit ?? 0) < 0 ? 'text-red-500 font-medium' : 'text-green-600 font-medium'}>
                    {Number(item.actualProfitOrLoss ?? item.expectedProfit ?? 0) >= 0 ? '+' : ''} ৳{Math.abs(Number(item.actualProfitOrLoss ?? item.expectedProfit ?? 0)).toLocaleString()}
                  </td>
                  <td><span className={`badge badge-${item.status === 'Disbursed' ? 'paid' : ((item.status === 'pending_admin_approval' || item.status === 'PendingAdminApproval') ? 'pending-admin-approval' : String(item.status || '').toLowerCase())}`}>{displayDisbursementStatus(item.status)}</span></td>
                  <td>{new Date(item.status === 'Disbursed' ? item.updatedAt : item.cycleEndDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody> */}
            <tbody>
              {profitRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-8">
                    No profit records yet
                  </td>
                </tr>
              )}

              {[...profitRecords]
                .sort(
                  (a, b) =>
                    Number(a.cycleNumber || 1) - Number(b.cycleNumber || 1),
                )
                .map((item) => (
                  <tr key={item._id}>
                    <td>{item.projectId?.title || "-"}</td>

                    <td>#{Number(item.cycleNumber || 1)}</td>

                    <td
                      className={
                        Number(
                          item.actualProfitOrLoss ?? item.expectedProfit ?? 0,
                        ) < 0
                          ? "text-red-500 font-medium"
                          : "text-green-600 font-medium"
                      }
                    >
                      {Number(
                        item.actualProfitOrLoss ?? item.expectedProfit ?? 0,
                      ) >= 0
                        ? "+"
                        : ""}{" "}
                      ৳
                      {Math.abs(
                        Number(
                          item.actualProfitOrLoss ?? item.expectedProfit ?? 0,
                        ),
                      ).toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`badge badge-${
                          item.status === "Disbursed"
                            ? "paid"
                            : item.status === "pending_admin_approval" ||
                                item.status === "PendingAdminApproval"
                              ? "pending-admin-approval"
                              : String(item.status || "").toLowerCase()
                        }`}
                      >
                        {displayDisbursementStatus(item.status)}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        item.status === "Disbursed"
                          ? item.updatedAt
                          : item.cycleEndDate,
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="font-semibold text-[#1a304c]">
            Investment Return Schedule
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Cycle</th>
                <th>Return Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {investmentReturns.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-8">
                    No return records yet
                  </td>
                </tr>
              )}

              {[...investmentReturns]
                .sort(
                  (a, b) =>
                    Number(a.cycleNumber || 1) - Number(b.cycleNumber || 1),
                )
                .map((item) => (
                  <tr key={item._id}>
                    <td>{item.projectId?.title || "-"}</td>

                    <td>#{Number(item.cycleNumber || 1)}</td>

                    <td className="font-bold text-blue-700">
                      ৳{Number(item.disbursementAmount || 0).toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`badge badge-${
                          item.status === "Disbursed"
                            ? "paid"
                            : item.status === "pending_admin_approval" ||
                                item.status === "PendingAdminApproval"
                              ? "pending-admin-approval"
                              : String(item.status || "").toLowerCase()
                        }`}
                      >
                        {displayDisbursementStatus(item.status)}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        item.cycleEndDate || item.createdAt,
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
