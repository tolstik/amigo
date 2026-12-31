import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api, labDownloadUrl, labEventsUrl, labViewUrl } from "../api/client";
import type { LabResult, LabResultInput } from "../api/types";
import { ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { labReference, labValue } from "./LabsPage";

function ResultEditor({ row, highlighted, onSaved }: { row: LabResult; highlighted: boolean; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(row);
  useEffect(() => { setForm(row); }, [row]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.patchLabResult(row.id, {
        analyte_name: form.analyte_name,
        value_numeric: form.value_numeric,
        value_text: form.value_text,
        comparator: form.comparator,
        unit: form.unit,
        observed_on: form.observed_on,
        specimen: form.specimen,
        method: form.method,
        reference_low: form.reference_low,
        reference_high: form.reference_high,
        reference_text: form.reference_text,
        deleted: form.deleted,
      });
      setEditing(false);
      onSaved();
    } catch {
      setError("Не удалось сохранить изменения строки.");
    } finally {
      setSaving(false);
    }
  }

  const rowClass = [row.deleted ? "is-deleted" : "", highlighted ? "is-highlighted" : ""].filter(Boolean).join(" ") || undefined;
  if (!editing) {
    return (
      <tr id={`result-${row.id}`} className={rowClass}>
        <th>{row.analyte_name}</th>
        <td>{labValue(row)}</td>
        <td>{labReference(row)}</td>
        <td>{row.observed_on ?? "—"}</td>
        <td>{row.source_page ?? "—"}</td>
        <td><button type="button" className="button button--ghost" onClick={() => setEditing(true)}>Исправить</button></td>
      </tr>
    );
  }
  return <tr id={`result-${row.id}`} className="result-edit-row"><td colSpan={6}><form className="inline-editor" onSubmit={save} aria-busy={saving}>
    <label>Показатель<input required value={form.analyte_name} onChange={(event) => setForm({ ...form, analyte_name: event.target.value })} /></label>
    <label>Число<input type="number" step="any" value={form.value_numeric ?? ""} onChange={(event) => setForm({ ...form, value_numeric: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Текст<input value={form.value_text ?? ""} onChange={(event) => setForm({ ...form, value_text: event.target.value || null })} /></label>
    <label>Сравнение<select value={form.comparator ?? ""} onChange={(event) => setForm({ ...form, comparator: (event.target.value || null) as LabResult["comparator"] })}><option value="">Нет</option><option value="<">&lt;</option><option value="<=">≤</option><option value="=">=</option><option value=">=">≥</option><option value=">">&gt;</option></select></label>
    <label>Единица<input value={form.unit ?? ""} onChange={(event) => setForm({ ...form, unit: event.target.value || null })} /></label>
    <label>Дата<input type="date" value={form.observed_on ?? ""} onChange={(event) => setForm({ ...form, observed_on: event.target.value || null })} /></label>
    <label>Материал<input value={form.specimen ?? ""} onChange={(event) => setForm({ ...form, specimen: event.target.value || null })} /></label>
    <label>Метод<input value={form.method ?? ""} onChange={(event) => setForm({ ...form, method: event.target.value || null })} /></label>
    <label>Референс от<input type="number" step="any" value={form.reference_low ?? ""} onChange={(event) => setForm({ ...form, reference_low: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Референс до<input type="number" step="any" value={form.reference_high ?? ""} onChange={(event) => setForm({ ...form, reference_high: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Референс текстом<input value={form.reference_text ?? ""} onChange={(event) => setForm({ ...form, reference_text: event.target.value || null })} /></label>
    <label className="check-inline"><input type="checkbox" checked={form.deleted} onChange={(event) => setForm({ ...form, deleted: event.target.checked })} />Не учитывать строку</label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="inline-editor__actions"><button className="button button--primary" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить"}</button><button type="button" className="button button--ghost" disabled={saving} onClick={() => { setForm(row); setError(null); setEditing(false); }}>Отмена</button></div>
  </form></td></tr>;
}

function emptyResult(): LabResultInput {
  return {
    analyte_name: "",
    value_numeric: null,
    value_text: null,
    comparator: null,
    unit: null,
    observed_on: null,
    specimen: null,
    method: null,
    reference_low: null,
    reference_high: null,
    reference_text: null,
    source_page: null,
  };
}

function AddResultForm({ documentId, onSaved }: { documentId: string; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<LabResultInput>(emptyResult);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (form.value_numeric === null && !form.value_text?.trim()) {
      setError("Укажите числовое или текстовое значение.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.createLabResult(documentId, form);
      setForm(emptyResult());
      setOpen(false);
      onSaved();
    } catch {
      setError("Не удалось добавить показатель.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return <button type="button" className="button button--secondary" onClick={() => setOpen(true)}>Добавить показатель</button>;
  }
  return <form className="panel inline-editor add-result-form" onSubmit={save} aria-busy={saving}>
    <div className="panel__head"><div><h2>Добавить показатель</h2><p>Для строки, которую распознавание пропустило.</p></div></div>
    <label>Показатель<input required value={form.analyte_name} onChange={(event) => setForm({ ...form, analyte_name: event.target.value })} /></label>
    <label>Число<input type="number" step="any" value={form.value_numeric ?? ""} onChange={(event) => setForm({ ...form, value_numeric: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Текст<input value={form.value_text ?? ""} onChange={(event) => setForm({ ...form, value_text: event.target.value || null })} /></label>
    <label>Сравнение<select value={form.comparator ?? ""} onChange={(event) => setForm({ ...form, comparator: (event.target.value || null) as LabResultInput["comparator"] })}><option value="">Нет</option><option value="<">&lt;</option><option value="<=">≤</option><option value="=">=</option><option value=">=">≥</option><option value=">">&gt;</option></select></label>
    <label>Единица<input value={form.unit ?? ""} onChange={(event) => setForm({ ...form, unit: event.target.value || null })} /></label>
    <label>Дата<input type="date" value={form.observed_on ?? ""} onChange={(event) => setForm({ ...form, observed_on: event.target.value || null })} /></label>
    <label>Материал<input value={form.specimen ?? ""} onChange={(event) => setForm({ ...form, specimen: event.target.value || null })} /></label>
    <label>Метод<input value={form.method ?? ""} onChange={(event) => setForm({ ...form, method: event.target.value || null })} /></label>
    <label>Референс от<input type="number" step="any" value={form.reference_low ?? ""} onChange={(event) => setForm({ ...form, reference_low: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Референс до<input type="number" step="any" value={form.reference_high ?? ""} onChange={(event) => setForm({ ...form, reference_high: event.target.value ? Number(event.target.value) : null })} /></label>
    <label>Референс текстом<input value={form.reference_text ?? ""} onChange={(event) => setForm({ ...form, reference_text: event.target.value || null })} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="inline-editor__actions"><button className="button button--primary" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить"}</button><button type="button" className="button button--ghost" disabled={saving} onClick={() => { setForm(emptyResult()); setError(null); setOpen(false); }}>Отмена</button></div>
  </form>;
}

export function LabDocumentPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const loader = useCallback((signal: AbortSignal) => api.labDocument(id, signal), [id]);
  const document = useApi(loader);
  const [busyAction, setBusyAction] = useState<"confirm" | "retry" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [splitView, setSplitView] = useState(false);

  useEffect(() => {
    const events = new EventSource(labEventsUrl(), { withCredentials: true });
    events.addEventListener("queue", document.reload);
    return () => events.close();
  }, [document.reload]);

  const row = document.data;
  const targetAnchor = location.hash ? location.hash.slice(1) : "";

  useEffect(() => {
    if (!targetAnchor || !row?.results?.length) return;
    const element = window.document.getElementById(targetAnchor);
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [targetAnchor, row?.results]);

  async function confirm() {
    setBusyAction("confirm");
    setActionError(null);
    setActionStatus(null);
    try {
      await api.confirmLab(id);
      setActionStatus("Документ и все активные строки подтверждены.");
      document.reload();
    } catch {
      setActionError("Не удалось подтвердить документ. Попробуйте ещё раз.");
    } finally {
      setBusyAction(null);
    }
  }

  async function retry() {
    setBusyAction("retry");
    setActionError(null);
    setActionStatus(null);
    try {
      await api.retryLab(id);
      setActionStatus("Документ повторно поставлен в очередь обработки.");
      document.reload();
    } catch {
      setActionError("Не удалось перезапустить обработку.");
    } finally {
      setBusyAction(null);
    }
  }

  return <>
    <PageHeader
      eyebrow="Документ"
      title={row?.filename ?? "Результаты распознавания"}
      description="Сверьте каждую строку с оригиналом. Исправленные данные сразу перестраивают историю и рекомендации."
      actions={<>
        <Link className="button button--secondary" to="/labs/upload">К списку</Link>
        {row && <button type="button" className="button button--secondary lab-split-toggle" aria-pressed={splitView} onClick={() => setSplitView((value) => !value)}>{splitView ? "Скрыть оригинал" : "Сверка рядом"}</button>}
        {row && <Link className="button button--secondary" to={`/labs/documents/${row.id}/view`}>Посмотреть</Link>}
        {row && <a className="button button--ghost" href={labDownloadUrl(row.id)}>Скачать</a>}
        {row?.status === "complete" && !row.verified && <button type="button" className="button button--primary" disabled={busyAction !== null} onClick={confirm}>{busyAction === "confirm" ? "Подтверждаем…" : "Всё проверено"}</button>}
        {row?.status === "failed" && <button type="button" className="button button--primary" disabled={busyAction !== null} onClick={retry}>{busyAction === "retry" ? "Запускаем…" : "Повторить"}</button>}
      </>}
    />
    {actionError && <p className="form-error" role="alert">{actionError}</p>}
    {actionStatus && <p className="form-success" role="status">{actionStatus}</p>}
    {document.loading && !document.data && <LoadingState />}
    {document.error && <ErrorState onRetry={document.reload} />}
    {row && (() => {
      const content = <>
        {row.status !== "complete" && <div className="panel processing-card"><span className="spinner" /><div><strong>{row.status === "failed" ? "Обработка не завершилась" : "Документ обрабатывается"}</strong><p>{row.error_code ?? "OCR и структурированное извлечение выполняются асинхронно."}</p></div></div>}
        {!!row.results?.length && <section className="panel lab-table-card"><div className="panel__head"><div><h2>Извлечённые результаты</h2><p>{row.verified ? "Документ подтверждён" : "Все строки пока помечены как не проверенные"}</p></div></div><div className="data-table-scroll"><table className="data-table"><thead><tr><th>Показатель</th><th>Значение</th><th>Референс</th><th>Дата</th><th>Страница</th><th /></tr></thead><tbody>{row.results.map((result) => <ResultEditor key={result.id} row={result} highlighted={targetAnchor === `result-${result.id}`} onSaved={document.reload} />)}</tbody></table></div></section>}
        {row.status === "complete" && <AddResultForm documentId={row.id} onSaved={document.reload} />}
        {row.extracted_text && <details className="panel extracted-text"><summary>Извлечённый текст</summary><pre>{row.extracted_text}</pre></details>}
      </>;
      if (!splitView) return content;
      return (
        <div className="lab-split-view">
          <section className="panel lab-split-view__viewer" aria-label="Оригинал документа">
            <iframe src={labViewUrl(row.id)} title={`Оригинал: ${row.filename}`} />
          </section>
          <div className="lab-split-view__content">{content}</div>
        </div>
      );
    })()}
  </>;
}
