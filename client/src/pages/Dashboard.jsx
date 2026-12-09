import api from "../api/axios";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Stats from "../components/Stats";
import AnalyticsOverview from "../components/AnalyticsOverview";
import BudgetTracker from "../components/BudgetTracker";
import TransactionList, { RecentTransactionsCard } from "../components/TransactionList";
import AIInsights from "../components/AIInsights";
import StatementUpload from "../components/StatementUpload";
import Reports from "../components/Reports";
import AddTransactionForm from "../components/AddTransactionForm";
import Footer from "../components/Footer";
import { normalizeCategory } from "../utils/categories";

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function Dashboard({ user, onUserUpdate, onLogout }) {
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [submittingTxn, setSubmittingTxn] = useState(false);
  const [externalCatFilter, setExternalCatFilter] = useState("all");
  const [editingTxn, setEditingTxn] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Settings modal state
  const [showSettings, setShowSettings] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [savingsGoal, setSavingsGoal] = useState(String(user?.monthlySavingsGoal || 0));
  const [savingProfile, setSavingProfile] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  const [form, setForm] = useState({
    amount: "",
    type: "expense",
    category: "Food",
    description: "",
    date: todayISO(),
    paymentMode: "UPI",
  });

  const fetchData = async () => {
    try {
      const [summaryRes, listRes, budgetRes] = await Promise.all([
        api.get("/transactions/summary"),
        api.get("/transactions"),
        api.get("/budgets"),
      ]);
      setSummary(summaryRes.data);
      setTransactions(Array.isArray(listRes.data) ? listRes.data : []);
      setBudgets(budgetRes.data?.budgets || []);
    } catch (err) {
      console.error("[fetchData]", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/transactions/summary"),
      api.get("/transactions"),
      api.get("/budgets"),
    ])
      .then(([summaryRes, listRes, budgetRes]) => {
        if (!active) return;
        setSummary(summaryRes.data);
        setTransactions(Array.isArray(listRes.data) ? listRes.data : []);
        setBudgets(budgetRes.data?.budgets || []);
      })
      .catch((err) => {
        console.error("[fetchData]", err.response?.data || err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const monthOptions = useMemo(() => {
    const set = new Set();
    const now = new Date();
    set.add(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    transactions.forEach((t) => {
      const d = new Date(t.date || t.createdAt);
      if (!isNaN(d.getTime())) {
        set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
      }
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const periodTransactions = useMemo(() => {
    if (selectedMonth === "all") return transactions;
    return transactions.filter((t) => {
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return ym === selectedMonth;
    });
  }, [transactions, selectedMonth]);

  const alerts = useMemo(() => {
    const list = [];
    const now = new Date();
    const curKey =
      selectedMonth !== "all"
        ? selectedMonth
        : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const monthCatSpend = {};
    transactions.forEach((t) => {
      if (t.type !== "expense") return;
      const d = new Date(t.date || t.createdAt);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (ym !== curKey) return;
      const cat = normalizeCategory(t.category);
      monthCatSpend[cat] = (monthCatSpend[cat] || 0) + (Number(t.amount) || 0);
    });

    budgets.forEach((b) => {
      const spent = monthCatSpend[normalizeCategory(b.category)] || 0;
      if (spent > b.limit) {
        list.push({
          level: "danger",
          title: `${b.category} budget exceeded`,
          detail: `Spent ₹${spent.toLocaleString("en-IN")} of ₹${b.limit.toLocaleString("en-IN")}`,
          section: "budget",
        });
      } else if (spent >= b.limit * 0.85) {
        list.push({
          level: "warn",
          title: `${b.category} budget at ${Math.round((spent / b.limit) * 100)}%`,
          detail: `₹${(b.limit - spent).toLocaleString("en-IN")} remaining`,
          section: "budget",
        });
      }
    });

    const reviewCount = transactions.filter((t) => t.category === "Review Needed").length;
    if (reviewCount > 0) {
      list.push({
        level: "warn",
        title: `${reviewCount} transaction${reviewCount > 1 ? "s" : ""} need review`,
        detail: "Assign categories in Transactions",
        section: "transactions",
      });
    }

    return list;
  }, [transactions, budgets, selectedMonth]);

  const handleAdd = async () => {
    setSubmittingTxn(true);
    try {
      await api.post("/transactions", {
        ...form,
        amount: Number(form.amount),
      });
      await fetchData();
      setForm({
        amount: "",
        type: "expense",
        category: "Food",
        description: "",
        date: todayISO(),
        paymentMode: "UPI",
      });
      setShowAddForm(false);
    } finally {
      setSubmittingTxn(false);
    }
  };

  const handleUpdateTransaction = async (id, payload) => {
    await api.put(`/transactions/${id}`, payload);
    await fetchData();
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      await fetchData();
    } catch (err) {
      console.error("[handleDelete]", err.response?.data || err.message);
    }
  };

  const handleSaveBudget = async (payload) => {
    await api.put("/budgets", payload);
    const res = await api.get("/budgets");
    setBudgets(res.data?.budgets || []);
  };

  const handleDeleteBudget = async (id) => {
    await api.delete(`/budgets/${id}`);
    setBudgets((prev) => prev.filter((b) => b._id !== id));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setSettingsMsg("");
    try {
      const res = await api.put("/auth/me", {
        name: profileName,
        monthlySavingsGoal: Number(savingsGoal) || 0,
      });
      if (res.data?.user) {
        onUserUpdate?.(res.data.user);
      }
      setSettingsMsg("Profile saved.");
      setTimeout(() => {
        setShowSettings(false);
        setSettingsMsg("");
      }, 600);
    } catch (err) {
      setSettingsMsg(err.response?.data?.message || "Failed to update settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPass(true);
    setSettingsMsg("");
    try {
      await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setSettingsMsg("Password changed successfully.");
    } catch (err) {
      setSettingsMsg(err.response?.data?.message || "Failed to change password.");
    } finally {
      setChangingPass(false);
    }
  };

  const openSettingsModal = () => {
    setProfileName(user?.name || "");
    setSavingsGoal(String(user?.monthlySavingsGoal || 0));
    setCurrentPassword("");
    setNewPassword("");
    setSettingsMsg("");
    setShowSettings(true);
  };

  const scrollTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onDashboardClick={() => scrollTo("hero")}
        onTransactionClick={() => scrollTo("transactions")}
        onAnalyticsClick={() => scrollTo("analytics")}
        onBudgetClick={() => scrollTo("budget")}
        onStatementClick={() => scrollTo("statements")}
        onReportsClick={() => scrollTo("reports")}
        onSettingsClick={openSettingsModal}
        onLogout={onLogout}
      />

      <main className="main-content">
        <section id="hero">
          <Topbar
            user={user}
            alerts={alerts}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (val.trim()) scrollTo("transactions");
            }}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOverviewClick={() => scrollTo("analytics")}
            onStatementClick={() => scrollTo("statements")}
            onAddClick={() => setShowAddForm(true)}
            onSettingsClick={openSettingsModal}
            onAlertAction={(sec) => {
              if (sec === "transactions") setExternalCatFilter("Review Needed");
              scrollTo(sec);
            }}
          />
        </section>

        {loading ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div className="bento-top-grid">
              <div className="skeleton-box" style={{ height: 340 }} />
              <div className="skeleton-box" style={{ height: 340 }} />
              <div className="skeleton-box" style={{ height: 340 }} />
            </div>
            <div className="skeleton-box" style={{ height: 280 }} />
          </div>
        ) : (
          <>
            {/* 3-Column Bento Grid */}
            <section className="bento-top-grid" aria-label="Financial summary bento">
              <div className="bento-col-stack">
                <Stats
                  transactions={periodTransactions}
                  summary={summary}
                  selectedMonth={selectedMonth}
                  onSelectMonth={setSelectedMonth}
                  monthOptions={monthOptions}
                />
                <section id="insights">
                  <AIInsights
                    transactions={transactions}
                    budgets={budgets}
                    selectedMonth={selectedMonth}
                    onReviewClick={() => {
                      setExternalCatFilter("Review Needed");
                      scrollTo("transactions");
                    }}
                  />
                </section>
              </div>

              <RecentTransactionsCard
                transactions={periodTransactions}
                onSeeAll={() => scrollTo("transactions")}
                onEditClick={(t) => {
                  setEditingTxn({
                    _id: t._id,
                    type: t.type,
                    amount: String(t.amount),
                    category:
                      t.category === "Review Needed"
                        ? "Review Needed"
                        : normalizeCategory(t.category),
                    merchant: t.merchant || "",
                    description: t.description || "",
                    paymentMode: t.paymentMode || "Bank",
                    date: t.date ? new Date(t.date).toISOString().split("T")[0] : "",
                  });
                }}
              />

              <section id="budget" style={{ display: "flex" }}>
                <BudgetTracker
                  transactions={transactions}
                  budgets={budgets}
                  selectedMonth={selectedMonth}
                  onSaveBudget={handleSaveBudget}
                  onDeleteBudget={handleDeleteBudget}
                />
              </section>
            </section>

            {/* Full-Width Cashflow Performance Chart */}
            <section id="analytics">
              <AnalyticsOverview transactions={transactions} />
            </section>

            {/* Full Transactions Ledger */}
            <section id="transactions">
              <TransactionList
                transactions={periodTransactions}
                handleDelete={handleDelete}
                handleUpdate={handleUpdateTransaction}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                externalCategoryFilter={externalCatFilter}
                onClearExternalFilter={() => setExternalCatFilter("all")}
                editingTxn={editingTxn}
                onSetEditingTxn={setEditingTxn}
              />
            </section>

            {/* Bank Statement Import */}
            <section id="statements">
              <StatementUpload onImportSuccess={fetchData} />
            </section>

            {/* Reports & Exports */}
            <section id="reports">
              <Reports transactions={transactions} selectedMonth={selectedMonth} />
            </section>
          </>
        )}

        <Footer />
      </main>

      {showAddForm && (
        <AddTransactionForm
          form={form}
          setForm={setForm}
          handleAdd={handleAdd}
          submitting={submittingTxn}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {showSettings && (
        <div className="mm-modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>Account &amp; Settings</h3>
              <button type="button" onClick={() => setShowSettings(false)}>✕</button>
            </div>
            {settingsMsg && (
              <div
                className={settingsMsg.toLowerCase().includes("fail") || settingsMsg.toLowerCase().includes("incorrect") || settingsMsg.toLowerCase().includes("must") ? "error-banner" : "insight-card"}
                style={{ marginBottom: 14 }}
              >
                {settingsMsg}
              </div>
            )}
            <form onSubmit={handleSaveProfile}>
              <div className="field-group">
                <label>EMAIL</label>
                <input type="email" value={user?.email || ""} disabled style={{ opacity: 0.6 }} />
              </div>
              <div className="field-group">
                <label>DISPLAY NAME</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                />
              </div>
              <div className="field-group">
                <label>MONTHLY SAVINGS GOAL (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={savingsGoal}
                  onChange={(e) => setSavingsGoal(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save Settings"}
              </button>
            </form>

            <form
              onSubmit={handleChangePassword}
              style={{
                marginTop: 20,
                paddingTop: 18,
                borderTop: "1px solid var(--border)",
              }}
            >
              <p className="card-subtitle" style={{ marginBottom: 10, fontWeight: 600 }}>
                CHANGE PASSWORD
              </p>
              <div className="field-group">
                <label>CURRENT PASSWORD</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="field-group">
                <label>NEW PASSWORD (MIN 6 CHARS)</label>
                <input
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="pill-btn"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={changingPass}
              >
                {changingPass ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
