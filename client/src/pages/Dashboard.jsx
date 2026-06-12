import api from "../api/axios";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Stats from "../components/Stats";
import QuickActions from "../components/QuickActions";
import AnalyticsOverview from "../components/AnalyticsOverview";
import BudgetTracker from "../components/BudgetTracker";
import TransactionList from "../components/TransactionList";
import AIInsights from "../components/AIInsights";
import StatementUpload from "../components/StatementUpload";
import Reports from "../components/Reports";
import AddTransactionForm from "../components/AddTransactionForm";

import Footer from "../components/Footer";

function Dashboard() {
  const token = sessionStorage.getItem("token");

  const [data, setData] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    amount: "", type: "expense", category: "Food",
    description: "", date: "", paymentMode: "Cash",
  });

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [summaryRes, listRes] = await Promise.all([
        api.get("/transactions/summary", { headers }),
        api.get("/transactions", { headers }),
      ]);
      setData(summaryRes.data);
      setTransactions(listRes.data);
    } catch (err) {
      console.log(err.response?.data || err.message);
    }
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.amount || form.amount <= 0) { alert("Enter valid amount"); return; }
    try {
      await api.post("/transactions", form, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
      setForm({ amount: "", type: "expense", category: "Food", description: "", date: "", paymentMode: "Cash" });
      setShowAddForm(false);
    } catch (err) { console.log(err.response?.data || err.message); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) { console.log(err.response?.data || err.message); }
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="app-shell">
      {/* Fixed sidebar */}
      <Sidebar
        onTransactionClick={() => scrollTo("transactions")}
        onAnalyticsClick={() => scrollTo("analytics")}
        onReportsClick={() => scrollTo("reports")}
        onListClick={() => scrollTo("budget")}
        onInfoClick={() => scrollTo("insights")}
        onInvestmentsClick={() => scrollTo("analytics")}
        onStatementClick={() => scrollTo("statements")}
      />

      {/* Right progress rail */}
      

      {/* Main scrollable content */}
      <main className="main-content">

        {/* 1. HERO */}
        <section id="hero">
          <Topbar onAddClick={() => { setShowAddForm(true); scrollTo("add-form"); }} />
        </section>

        {/* 2. STATS */}
        <Stats data={data} />

        {/* 3. QUICK ACTIONS */}
        <section id="quick-actions">
          <QuickActions
            onAddClick={() => { setShowAddForm(true); scrollTo("add-form"); }}
            onStatementClick={() => scrollTo("statements")}
            onReportsClick={() => scrollTo("reports")}
            onAnalyticsClick={() => scrollTo("analytics")}
          />
        </section>

        {/* 4. ANALYTICS */}
        <section id="analytics">
          <AnalyticsOverview transactions={transactions} />
        </section>

        {/* 5. BUDGET TRACKER */}
        <section id="budget">
          <BudgetTracker transactions={transactions} />
        </section>

        {/* 6. RECENT TRANSACTIONS */}
        <section id="transactions">
          <TransactionList
            transactions={transactions}
            handleDelete={handleDelete}
          />
        </section>

        {/* ADD FORM (shown on demand) */}
        {showAddForm && (
          <section id="add-form">
            <AddTransactionForm
              form={form}
              setForm={setForm}
              handleAdd={handleAdd}
            />
          </section>
        )}

        {/* 7. AI INSIGHTS */}
        <section id="insights">
          <AIInsights transactions={transactions} data={data} />
        </section>

        {/* 8. BANK STATEMENT IMPORT */}
        <section id="statements">
          <div className="section">
            <div className="section-header">
              <h2 className="section-title">Bank Statement Import</h2>
            </div>
            <StatementUpload onImportSuccess={fetchData} />
          </div>
        </section>

        {/* 9. REPORTS */}
        <section id="reports">
          <Reports transactions={transactions} />
        </section>

        {/* 10. FOOTER */}
        <Footer />
      </main>
    </div>
  );
}

export default Dashboard;