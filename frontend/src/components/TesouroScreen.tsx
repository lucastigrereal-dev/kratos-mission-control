import { useMoney } from "../hooks/useMoney";

export default function TesouroScreen() {
  const { data, loading, error } = useMoney();

  if (loading) return <div style={{ padding: 24, color: "#94a3b8" }}>Carregando finanças...</div>;
  if (error) return <div style={{ padding: 24, color: "#ef4444" }}>Erro: {error}</div>;

  const m = data!;

  return (
    <div style={{ padding: 24, color: "#e2e8f0" }}>
      <h2 style={{ marginBottom: 16, fontSize: 20 }}>Tesouro / Finanças</h2>

      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <Card title="Leads Qualificados" value={m.leads_count.toString()} color="#38bdf8" />
        <Card title="Prioridade ALTA" value={m.alta.toString()} color="#22c55e" />
        <Card title="Reach Total" value={m.reach_total.toLocaleString()} color="#f59e0b" />
        <Card title="CPM OMNIS" value={`R$${m.cpm}`} color="#a855f7" />
      </div>

      <h3 style={{ marginBottom: 12, fontSize: 16 }}>Projeção de Receita</h3>
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <Card title="Starter (R$350)" value={`R$${m.potencial_starter.toLocaleString()}`} color="#3b82f6" />
        <Card title="Growth/mês (R$990)" value={`R$${m.potencial_growth.toLocaleString()}`} color="#22c55e" />
        <Card title="Premium (R$1.200)" value={`R$${m.potencial_premium.toLocaleString()}`} color="#f59e0b" />
      </div>

      <div style={{ background: "#1e293b", padding: 20, borderRadius: 8, border: "1px solid #334155", marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Economia vs Meta Ads</div>
        <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5 }}>
          Alcance de {m.reach_total.toLocaleString()} pessoas:
          <br />
          - Meta Ads (CPM R$20): R$ {((m.reach_total / 1000) * 20).toLocaleString()}
          <br />
          - OMNIS (CPM R${m.cpm}): R$ {((m.reach_total / 1000) * m.cpm).toLocaleString()}
          <br />
          - <strong style={{ color: "#22c55e" }}>Economia: R$ {m.economia_vs_meta.toLocaleString()} ({Math.round((1 - m.cpm / 20) * 100)}%)</strong>
        </div>
      </div>

      <div style={{ background: "#1e293b", padding: 20, borderRadius: 8, border: "1px solid #334155" }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Conversão Estimada</div>
        <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5 }}>
          Taxa de conversão realista (5% dos leads ALTA):
          <br />
          - {m.conversao_estimada} contratos Growth/mês
          <br />
          - Receita mensal estimada: <strong style={{ color: "#22c55e" }}>R$ {m.receita_mensal_estimada.toLocaleString()}/mês</strong>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, color }: { title: string; value: string; color: string }) {
  return (
    <div style={{ background: "#1e293b", padding: "16px 20px", borderRadius: 8, border: "1px solid #334155", minWidth: 140 }}>
      <div style={{ fontSize: 12, color: "#94a3b8" }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, marginTop: 4 }}>{value}</div>
    </div>
  );
}
