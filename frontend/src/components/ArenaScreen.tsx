import { useState } from "react";
import { useArenaLeads } from "../hooks/useArenaLeads";

export default function ArenaScreen() {
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const { leads, meta, loading, error } = useArenaLeads();

  const filtered = leads.filter(
    (l) =>
      l.handle.toLowerCase().includes(filter.toLowerCase()) ||
      l.cidade.toLowerCase().includes(filter.toLowerCase()) ||
      l.nicho.toLowerCase().includes(filter.toLowerCase())
  );

  const alta = meta?.alta ?? 0;
  const totalReach = meta?.reach_total ?? 0;

  function copyDM(lead: (typeof leads)[0]) {
    const templates: Record<string, string> = {
      viagem: `Oi ${lead.handle.replace("@", "")}! Vi seu perfil de viagens em ${lead.cidade}. Trabalho com collabs para hoteis da regiao. Topa uma parceria?`,
      gastronomia: `Oi ${lead.handle.replace("@", "")}! Adoro seu conteudo gastronomico em ${lead.cidade}. Tenho proposta de collab para restaurantes. Bora conversar?`,
      familia: `Oi ${lead.handle.replace("@", "")}! Seu perfil de familia em ${lead.cidade} e otimo. Trabalho com parcerias para hoteis familiares. Interessado?`,
    };
    const msg = templates[lead.nicho] || templates["viagem"];
    navigator.clipboard.writeText(msg);
    setCopied(lead.id);
    setTimeout(() => setCopied(null), 2000);
  }

  if (loading) return <div style={{ padding: 24, color: "#94a3b8" }}>Carregando leads...</div>;
  if (error) return <div style={{ padding: 24, color: "#ef4444" }}>Erro: {error}</div>;

  return (
    <div style={{ padding: 24, color: "#e2e8f0" }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ background: "#1e293b", padding: "12px 20px", borderRadius: 8, border: "1px solid #334155" }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Leads Qualificados</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#38bdf8" }}>{meta?.total ?? 0}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "12px 20px", borderRadius: 8, border: "1px solid #334155" }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Prioridade ALTA</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#22c55e" }}>{alta}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "12px 20px", borderRadius: 8, border: "1px solid #334155" }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Reach Estimado</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#f59e0b" }}>{totalReach.toLocaleString()}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "12px 20px", borderRadius: 8, border: "1px solid #334155" }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>Potencial Growth/mes</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#a855f7" }}>R$ {((meta?.total ?? 0) * 990).toLocaleString()}</div>
        </div>
      </div>

      <input
        placeholder="Filtrar por cidade, nicho ou handle..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "10px 14px",
          marginBottom: 16,
          background: "#0f172a",
          border: "1px solid #334155",
          borderRadius: 8,
          color: "#e2e8f0",
          fontSize: 14,
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((lead) => (
          <div
            key={lead.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "12px 16px",
              background: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 8,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{lead.handle}</div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>
                {lead.cidade} | {lead.nicho} | {lead.seguidores.toLocaleString()} seguidores | {lead.engajamento_pct}% engajamento
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: lead.score_omnis >= 80 ? "#22c55e" : "#f59e0b" }}>
                {lead.score_omnis}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{lead.prioridade}</div>
            </div>
            <button
              onClick={() => copyDM(lead)}
              style={{
                padding: "8px 14px",
                background: copied === lead.id ? "#22c55e" : "#3b82f6",
                border: "none",
                borderRadius: 6,
                color: "#fff",
                fontSize: 12,
                cursor: "pointer",
                minWidth: 90,
              }}
            >
              {copied === lead.id ? "Copiado!" : "Copiar DM"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
