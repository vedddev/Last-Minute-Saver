import { useCallback, useEffect, useState } from "react";
import aiService from "../services/aiService";
import { errorText } from "../utils/tasks";

function Bars({ data, unit }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="bars" role="img" aria-label={data.map((d) => `${d.label}: ${d.value} ${unit}`).join(", ")}>
      {data.map((d, i) => (
        <div key={i} className={`bar ${i === data.length - 1 ? "now-bar" : ""} ${d.value ? "" : "zero"}`}>
          <b>{d.value || ""}</b>
          <i style={{ height: `${(d.value / max) * 72}%` }} />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function Meter({ label, value }) {
  return (
    <div className="meter">
      <div><span>{label}</span><span>{value === null ? "No data yet" : `${value}%`}</span></div>
      <div className="track"><i style={{ width: `${value ?? 0}%` }} /></div>
    </div>
  );
}

const NoCompletions = () => <p className="muted">Complete a task and it will show up here.</p>;

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      aiService
        .analyze()
        .then((res) => {
          setData(res.data.analysis);
          setError(null);
        })
        .catch((e) => setError(errorText(e, "Your analytics couldn't be loaded."))),
    []
  );

  useEffect(() => { load(); }, [load]);

  return (
    <main className="page">
      <div className="page-head"><h1>Analytics</h1></div>

      {error && (
        <p className="notice" role="alert">
          {error}
          <button type="button" className="text-btn" onClick={load}>Try again</button>
        </p>
      )}
      {!data && !error && <div className="skeleton" style={{ height: 320, borderRadius: 30 }} />}

      {data && data.total_tasks === 0 && (
        <section className="panel empty">
          <h2>Nothing to measure yet</h2>
          <p>Add and complete a few tasks, and your progress will build up here.</p>
        </section>
      )}

      {data && data.total_tasks > 0 && (
        <>
          <div className="stats-top">
            <section className="score">
              <h2>Deadline health</h2>
              <div>
                <strong>{data.productivity_score}</strong>
                <p>
                  {data.high_risk_tasks.length
                    ? `Out of 100. Each task at risk of missing its deadline takes off 15.`
                    : "Out of 100. Nothing is at risk of missing its deadline."}
                </p>
              </div>
            </section>
            <section className="panel">
              <div className="panel-head"><h2>Completed in the last 7 days</h2></div>
              {data.weekly.length ? <Bars data={data.weekly} unit="completed" /> : <NoCompletions />}
            </section>
          </div>

          <section className="panel" style={{ marginBottom: 20 }}>
            <div className="figures">
              {[
                ["Tasks completed", `${data.completed_tasks} of ${data.total_tasks}`],
                ["Day streak", data.streak],
                ["Hours of work finished this week", data.focus_time],
                ["Most productive day", data.most_productive_day ?? "–"],
              ].map(([label, value]) => (
                <div key={label} className="figure"><strong>{value}</strong><span>{label}</span></div>
              ))}
            </div>
          </section>

          <div className="stats-two">
            <section className="panel">
              <div className="panel-head"><h2>How you're doing</h2></div>
              <div className="meters">
                <Meter label="Completed" value={data.completion_rate} />
                <Meter label="Finished on time" value={data.on_time_rate} />
              </div>
              {data.insights.length > 0 && (
                <ul style={{ display: "grid", gap: 8, marginTop: 22 }}>
                  {data.insights.map((text) => <li key={text} className="muted">{text}</li>)}
                </ul>
              )}
            </section>
            <section className="panel">
              <div className="panel-head"><h2>Completed by week</h2></div>
              {data.monthly.length ? <Bars data={data.monthly} unit="completed" /> : <NoCompletions />}
            </section>
          </div>

          {data.high_risk_tasks.length > 0 && (
            <section className="panel" style={{ marginTop: 20 }}>
              <h2>At risk</h2>
              <ul className="rows" style={{ marginTop: 6 }}>
                {data.high_risk_tasks.map((task, i) => (
                  <li key={i} className="task">
                    <div className="task-main">
                      <h3>{task.title}</h3>
                      <p className="muted">{task.reason} {task.recommendation}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}
