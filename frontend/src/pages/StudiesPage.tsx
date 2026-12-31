import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, studyEventsUrl } from "../api/client";
import type { StudyDocument, StudyModality } from "../api/types";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { formatDate, formatDateTime } from "../lib/format";

const modalityLabel: Record<StudyModality, string> = {
  ultrasound: "УЗИ",
  mri: "МРТ",
  ct: "КТ",
  xray: "Рентген",
  ecg: "ЭКГ",
  other: "Другое",
};

export function StudiesPage() {
  const loader = useCallback((signal: AbortSignal) => api.studies(signal), []);
  const studies = useApi(loader);
  const [modality, setModality] = useState<StudyModality>("ultrasound");
  const [observedOn, setObservedOn] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [modalityFilter, setModalityFilter] = useState<StudyModality | "all">("all");

  useEffect(() => {
    const events = new EventSource(studyEventsUrl(), { withCredentials: true });
    events.addEventListener("queue", studies.reload);
    return () => events.close();
  }, [studies.reload]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, 25);
    event.target.value = "";
    if (!files.length) return;
    setUploading(true);
    setMessage(null);
    setError(null);
    let accepted = 0;
    try {
      for (const file of files) {
        if (file.size > 20 * 1024 * 1024) continue;
        try {
          await api.uploadStudy(file, modality, undefined, observedOn || undefined);
          accepted += 1;
        } catch {
          // Continue with the remaining reports; the final count makes partial acceptance visible.
        }
      }
    } finally {
      setUploading(false);
    }
    setMessage(`${accepted} из ${files.length} исследований поставлены в очередь.`);
    studies.reload();
  }

  async function remove(row: StudyDocument) {
    if (!window.confirm(`Удалить исследование «${row.title || row.filename}»?`)) return;
    setBusyId(row.id);
    setError(null);
    try {
      await api.deleteStudy(row.id);
      studies.reload();
    } catch {
      setError("Не удалось удалить исследование.");
    } finally {
      setBusyId(null);
    }
  }

  const rows = studies.data ?? [];
  const filteredRows = useMemo(() => {
    const wanted = query.trim().toLocaleLowerCase("ru-RU");
    return rows.filter((row) => {
      if (modalityFilter !== "all" && row.modality !== modalityFilter) return false;
      if (!wanted) return true;
      return [row.title, row.filename, row.conclusion, row.observed_on, modalityLabel[row.modality]]
        .some((value) => String(value ?? "").toLocaleLowerCase("ru-RU").includes(wanted));
    });
  }, [rows, query, modalityFilter]);

  return <>
    <PageHeader eyebrow="Документы исследований" title="Исследования" description="Заключения УЗИ, МРТ, КТ, рентгена и других исследований. DICOM в этой версии не поддерживается." />
    <section className="panel study-upload">
      <label>Тип исследования<select value={modality} onChange={(event) => setModality(event.target.value as StudyModality)}>{Object.entries(modalityLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Дата исследования<input type="date" value={observedOn} onChange={(event) => setObservedOn(event.target.value)} /></label>
      <label className={`button button--primary${uploading ? " is-disabled" : ""}`}>{uploading ? "Загружаем…" : "Выбрать до 25 файлов"}<input className="visually-hidden" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic" disabled={uploading} onChange={upload} /></label>
    </section>
    {message && <p className="form-status" role="status">{message}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {studies.loading && !studies.data && <LoadingState />}
    {studies.error && <ErrorState onRetry={studies.reload} />}
    {!studies.loading && !studies.error && !rows.length && <EmptyState title="Исследований пока нет" text="Загрузите отчёт или заключение в PDF, JPG, PNG или HEIC." />}
    {!!rows.length && (
      <section className="panel lab-filters" aria-label="Поиск и фильтр исследований">
        <label>Поиск<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название, заключение или дата" /></label>
        <label>Тип<select value={modalityFilter} onChange={(event) => setModalityFilter(event.target.value as StudyModality | "all")}><option value="all">Все типы</option>{Object.entries(modalityLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <span>Найдено: {filteredRows.length}</span>
      </section>
    )}
    {!!filteredRows.length && <section className="document-list">{filteredRows.map((row) => <article className="panel document-row" key={row.id}>
      <div><strong>{row.title || row.filename}</strong><small>{modalityLabel[row.modality]} · {formatDate(row.observed_on)} · загружено {formatDateTime(row.created_at)}</small>{row.queue_position && <small>Позиция в очереди: {row.queue_position}</small>}<div className="queue-progress"><span style={{ width: `${row.progress_percent}%` }} /></div></div>
      <span className={`job-status job-status--${row.status}`}>{row.status === "complete" ? row.verified ? "Проверено" : "Нужно проверить" : row.status === "queued" ? "В очереди" : row.status === "processing" ? "Обрабатывается" : "Ошибка"}</span>
      <div className="document-row__actions"><Link className="button button--secondary" to={`/studies/${row.id}/view`}>Посмотреть</Link><Link className="button button--ghost" to={`/studies/${row.id}`}>Заключение</Link><button className="button button--ghost" disabled={busyId === row.id} onClick={() => remove(row)}>{busyId === row.id ? "Удаляем…" : "Удалить"}</button></div>
    </article>)}</section>}
    {!!rows.length && !filteredRows.length && <EmptyState title="По фильтру ничего не найдено" text="Измените запрос или выберите все типы исследований." />}
  </>;
}
