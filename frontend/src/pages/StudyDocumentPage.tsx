import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api, studyEventsUrl } from "../api/client";
import type { StudyDocument, StudyModality } from "../api/types";
import { ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { useApi } from "../hooks/useApi";

export function StudyDocumentPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const loader = useCallback((signal: AbortSignal) => api.study(id, signal), [id]);
  const study = useApi(loader);
  const [form, setForm] = useState<StudyDocument | null>(null);
  const [busy, setBusy] = useState<"save" | "confirm" | "retry" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const targetAnchor = location.hash ? location.hash.slice(1) : "";

  useEffect(() => { if (study.data) setForm(study.data); }, [study.data]);
  useEffect(() => {
    const events = new EventSource(studyEventsUrl(), { withCredentials: true });
    events.addEventListener("queue", study.reload);
    return () => events.close();
  }, [study.reload]);

  useEffect(() => {
    if (!targetAnchor || !form || form.status !== "complete") return;
    const element = window.document.getElementById(targetAnchor);
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [targetAnchor, form]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy("save");
    setError(null);
    setStatusMessage(null);
    try {
      await api.patchStudy(id, {
        modality: form.modality,
        title: form.title,
        observed_on: form.observed_on,
        findings: form.findings,
        conclusion: form.conclusion,
      });
      setStatusMessage("Исправления сохранены.");
      study.reload();
    } catch {
      setError("Не удалось сохранить исправления.");
    } finally {
      setBusy(null);
    }
  }

  async function confirm() {
    setBusy("confirm");
    setError(null);
    setStatusMessage(null);
    try {
      await api.confirmStudy(id);
      setStatusMessage("Исследование подтверждено.");
      study.reload();
    } catch {
      setError("Не удалось подтвердить исследование.");
    } finally {
      setBusy(null);
    }
  }

  async function retry() {
    setBusy("retry");
    setError(null);
    setStatusMessage(null);
    try {
      await api.retryStudy(id);
      setStatusMessage("Исследование повторно поставлено в очередь.");
      study.reload();
    } catch {
      setError("Не удалось перезапустить обработку.");
    } finally {
      setBusy(null);
    }
  }

  return <>
    <PageHeader
      eyebrow="Исследование"
      title={form?.title || form?.filename || "Заключение"}
      description="Сверьте выделенные факты и заключение с оригиналом перед подтверждением."
      actions={<>
        <Link className="button button--secondary" to="/studies">К списку</Link>
        <Link className="button button--secondary" to={`/studies/${id}/view`}>Посмотреть оригинал</Link>
        {form?.status === "complete" && !form.verified && <button type="button" className="button button--primary" disabled={busy !== null} onClick={confirm}>{busy === "confirm" ? "Подтверждаем…" : "Всё проверено"}</button>}
        {form?.status === "failed" && <button type="button" className="button button--primary" disabled={busy !== null} onClick={retry}>{busy === "retry" ? "Запускаем…" : "Повторить"}</button>}
      </>}
    />
    {error && <p className="form-error" role="alert">{error}</p>}
    {statusMessage && <p className="form-success" role="status">{statusMessage}</p>}
    {study.loading && !study.data && <LoadingState />}
    {study.error && <ErrorState onRetry={study.reload} />}
    {form && form.status !== "complete" && <div className="panel processing-card"><span className="spinner" /><div><strong>Исследование обрабатывается</strong><p>{form.error_code || `Этап: ${form.processing_stage}, ${form.progress_percent}%`}</p></div></div>}
    {form?.status === "complete" && form.findings.length > 0 && (
      <section className="panel study-anchors" aria-label="Структурированные факты">
        <div className="panel__head"><div><span className="eyebrow">Выделенные пункты</span><h2>Наблюдения</h2></div></div>
        <ol className="study-anchors__list">
          {form.findings.map((finding, index) => (
            <li
              key={`finding-${index}`}
              id={`finding-${index}`}
              className={targetAnchor === `finding-${index}` ? "is-highlighted" : undefined}
            >
              {finding}
            </li>
          ))}
        </ol>
      </section>
    )}
    {form?.status === "complete" && <form className="panel study-editor" onSubmit={save} aria-busy={busy === "save"}>
      <label>Название<input value={form.title ?? ""} onChange={(event) => setForm({ ...form, title: event.target.value || null })} /></label>
      <label>Тип<select value={form.modality} onChange={(event) => setForm({ ...form, modality: event.target.value as StudyModality })}><option value="ultrasound">УЗИ</option><option value="mri">МРТ</option><option value="ct">КТ</option><option value="xray">Рентген</option><option value="ecg">ЭКГ</option><option value="other">Другое</option></select></label>
      <label>Дата<input type="date" value={form.observed_on ?? ""} onChange={(event) => setForm({ ...form, observed_on: event.target.value || null })} /></label>
      <label className="study-editor__wide">Наблюдения, по одному абзацу<textarea rows={10} value={form.findings.join("\n\n")} onChange={(event) => setForm({ ...form, findings: event.target.value.split(/\n\s*\n/).map((value) => value.trim()).filter(Boolean) })} /></label>
      <label id="conclusion" className={`study-editor__wide${targetAnchor === "conclusion" ? " is-highlighted" : ""}`}>Заключение<textarea rows={7} value={form.conclusion ?? ""} onChange={(event) => setForm({ ...form, conclusion: event.target.value || null })} /></label>
      <button className="button button--primary" disabled={busy !== null}>{busy === "save" ? "Сохраняем…" : "Сохранить исправления"}</button>
    </form>}
    {form?.extracted_text && <details className="panel extracted-text"><summary>Распознанный текст для сверки</summary><pre>{form.extracted_text}</pre></details>}
  </>;
}
