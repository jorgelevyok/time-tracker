/**
 * Dashboard principal.
 * Carga proyectos y registros, muestra estadísticas, el temporizador y el listado con filtros.
 */
import { Plus } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import Button from "../../components/form/Button/Button.jsx"
import Header from "../../components/layout/Header/Header.jsx"
import ConfirmDialog from "../../components/ui/ConfirmDialog/ConfirmDialog.jsx"
import Pagination from "../../components/ui/Pagination/Pagination.jsx"
import PaperBackground from "../../components/ui/PaperBackground/PaperBackground.jsx"
import { STATUS_FILTER_ALL } from "../../constants/entryStatus.js"
import { ENTRY_SORT } from "../../constants/entrySort.js"
import { useAuth } from "../../context/auth-context.js"
import { create as createProject, getAll as getProjects } from "../../services/projects.service.js"
import {
  create as createEntry,
  getAll as getTimeEntries,
  remove as removeEntry,
  update as updateEntry,
} from "../../services/timeEntries.service.js"
import { countByStatus, filterEntries, minutesInWeek, minutesOnDate, sortEntries } from "../../utils/entries.js"
import { formatCount, formatMinutes, toDateKey } from "../../utils/time.js"
import DashboardHeading from "./components/DashboardHeading/DashboardHeading.jsx"
import DashboardStats from "./components/DashboardStats/DashboardStats.jsx"
import EntryForm from "./components/EntryForm/EntryForm.jsx"
import ProjectForm from "./components/ProjectForm/ProjectForm.jsx"
import StatusSummary from "./components/StatusSummary/StatusSummary.jsx"
import TimeEntryFilters from "./components/TimeEntryFilters/TimeEntryFilters.jsx"
import TimeEntryList from "./components/TimeEntryList/TimeEntryList.jsx"
import Timer from "./components/Timer/Timer.jsx"
import "./Dashboard.css"

const DESKTOP_QUERY = "(min-width: 861px)"
const MOBILE_PAGE_SIZE = 4

/** Indica si el viewport coincide con una media query y se actualiza al redimensionar. */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [query])

  return matches
}

function Dashboard() {
  const { user } = useAuth()
  const listRef = useRef(null)
  const [projects, setProjects] = useState([])
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [actionError, setActionError] = useState("")
  const [query, setQuery] = useState("")
  const [projectId, setProjectId] = useState("")
  const [status, setStatus] = useState(STATUS_FILTER_ALL)
  const [sort, setSort] = useState(ENTRY_SORT.STATUS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(MOBILE_PAGE_SIZE)
  const [formEntry, setFormEntry] = useState(undefined)
  const [formOpen, setFormOpen] = useState(false)
  const [formSaving, setFormSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [projectFormOpen, setProjectFormOpen] = useState(false)
  const [projectSaving, setProjectSaving] = useState(false)
  const [projectError, setProjectError] = useState("")
  const [entryToDelete, setEntryToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState("")
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const today = useMemo(() => new Date(), [])

  // Carga inicial de proyectos y registros.
  useEffect(() => {
    let cancelled = false

    async function loadDashboard() {
      setLoading(true)
      setLoadError("")

      try {
        const [projectList, entryList] = await Promise.all([getProjects(), getTimeEntries()])
        if (cancelled) return
        setProjects(Array.isArray(projectList) ? projectList : [])
        setEntries(Array.isArray(entryList) ? entryList : [])
      } catch (error) {
        if (!cancelled) setLoadError(error.message || "No se pudieron cargar los registros.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadDashboard()
    return () => {
      cancelled = true
    }
  }, [])

  const projectsById = useMemo(
    () => new Map(projects.map((project) => [project.project_id_public, project])),
    [projects],
  )

  const counts = useMemo(() => countByStatus(entries), [entries])
  const hoursToday = useMemo(
    () => formatMinutes(minutesOnDate(entries, today)),
    [entries, today],
  )
  const hoursWeek = useMemo(
    () => formatMinutes(minutesInWeek(entries, today)),
    [entries, today],
  )
  const visibleEntries = useMemo(() => {
    return sortEntries(filterEntries(entries, { query, projectId, status }), sort)
  }, [entries, query, projectId, status, sort])

  // En desktop calcula cuántas tarjetas entran en el alto disponible.
  useEffect(() => {
    if (!isDesktop) return undefined

    const node = listRef.current
    if (!node) return undefined

    const measure = () => {
      const list = node.querySelector(".entry-list")
      const styles = getComputedStyle(list || node)
      const gap = Number.parseFloat(styles.rowGap || styles.gap) || 10
      const card = node.querySelector(".entry-card")
      const cardHeight = card?.getBoundingClientRect().height || 92
      const nodeStyles = getComputedStyle(node)
      const padding = Number.parseFloat(nodeStyles.paddingBottom) || 0
      const available = node.clientHeight - padding
      if (available <= 0 || cardHeight <= 0) return
      const next = Math.max(1, Math.floor((available + gap) / (cardHeight + gap)))
      setPageSize((current) => (current === next ? current : next))
    }

    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [isDesktop, visibleEntries.length, page])

  const safePageSize = Math.max(1, isDesktop ? pageSize : MOBILE_PAGE_SIZE)
  const pageCount = Math.max(1, Math.ceil(visibleEntries.length / safePageSize) || 1)
  const currentPage = Math.min(page, pageCount)
  const pagedEntries = visibleEntries.slice(
    (currentPage - 1) * safePageSize,
    currentPage * safePageSize,
  )

  function replaceEntry(updated) {
    setEntries((current) =>
      current.map((entry) => (entry.entry_id_public === updated.entry_id_public ? updated : entry)),
    )
  }

  /** Cambia el estado de forma optimista y revierte si la API falla. */
  async function handleStatusChange(entryIdPublic, nextStatus) {
    const previous = entries.find((entry) => entry.entry_id_public === entryIdPublic)
    if (!previous || previous.entry_status === nextStatus) return

    setActionError("")
    setEntries((current) =>
      current.map((entry) =>
        entry.entry_id_public === entryIdPublic ? { ...entry, entry_status: nextStatus } : entry,
      ),
    )

    try {
      const updated = await updateEntry(entryIdPublic, { entry_status: nextStatus })
      replaceEntry(updated)
    } catch (error) {
      replaceEntry(previous)
      setActionError(error.message || "No se pudo actualizar el estado.")
    }
  }

  async function handleCreate(body) {
    const created = await createEntry({
      ...body,
      entry_date: body.entry_date ?? toDateKey(new Date()),
    })
    setEntries((current) => [created, ...current])
    setPage(1)
    return created
  }

  async function handleFormSubmit(body) {
    setFormSaving(true)
    setFormError("")

    try {
      if (formEntry) {
        const updated = await updateEntry(formEntry.entry_id_public, body)
        replaceEntry(updated)
      } else {
        await handleCreate(body)
      }
      setFormOpen(false)
      setFormEntry(undefined)
    } catch (error) {
      setFormError(error.message || "No se pudo guardar el registro.")
    } finally {
      setFormSaving(false)
    }
  }

  function handleDelete(entry) {
    setDeleteError("")
    setEntryToDelete(entry)
  }

  function closeDeleteDialog() {
    if (deleting) return
    setEntryToDelete(null)
    setDeleteError("")
  }

  async function handleConfirmDelete() {
    if (!entryToDelete) return

    setDeleting(true)
    setDeleteError("")
    setActionError("")

    try {
      await removeEntry(entryToDelete.entry_id_public)
      setEntries((current) =>
        current.filter((item) => item.entry_id_public !== entryToDelete.entry_id_public),
      )
      setEntryToDelete(null)
    } catch (error) {
      setDeleteError(error.message || "No se pudo eliminar el registro.")
    } finally {
      setDeleting(false)
    }
  }

  /** Un segundo click en la misma tarjeta de estado quita el filtro. */
  function handleStatusToggle(nextStatus) {
    setStatus((current) => (current === nextStatus ? STATUS_FILTER_ALL : nextStatus))
    setPage(1)
  }

  function handleQueryChange(value) {
    setQuery(value)
    setPage(1)
  }

  function handleProjectChange(value) {
    setProjectId(value)
    setPage(1)
  }

  function handleStatusFilterChange(value) {
    setStatus(value)
    setPage(1)
  }

  function openCreateForm() {
    setFormEntry(undefined)
    setFormError("")
    setFormOpen(true)
  }

  function openProjectForm() {
    setProjectError("")
    setProjectFormOpen(true)
  }

  function closeProjectForm() {
    if (projectSaving) return
    setProjectFormOpen(false)
    setProjectError("")
  }

  async function handleProjectSubmit(body) {
    setProjectSaving(true)
    setProjectError("")

    try {
      const created = await createProject(body)
      setProjects((current) => [...current, created])
      setProjectFormOpen(false)
    } catch (error) {
      setProjectError(error.message || "No se pudo crear el proyecto.")
    } finally {
      setProjectSaving(false)
    }
  }

  function openEditForm(entry) {
    setFormEntry(entry)
    setFormError("")
    setFormOpen(true)
  }

  function closeForm() {
    if (formSaving) return
    setFormOpen(false)
    setFormEntry(undefined)
    setFormError("")
  }

  const emptyMessage = loading
    ? "Cargando registros..."
    : loadError
      ? loadError
      : "No hay registros para estos filtros."

  return (
    <PaperBackground>
      <div className="dashboard">
        <Header userName={user?.user_display_name ?? ""} />
        <hr className="dashboard__rule" />

        <main className="dashboard__main">
          <div className="dashboard__intro">
            <DashboardHeading date={today} />
            <DashboardStats
              hoursToday={hoursToday}
              hoursWeek={hoursWeek}
              projectCount={formatCount(projects.length)}
            />
          </div>

          {actionError ? (
            <p className="dashboard__error" role="alert">
              {actionError}
            </p>
          ) : null}

          <div className="dashboard__body">
            <Timer
              projects={projects}
              disabled={loading || Boolean(loadError)}
              onSave={handleCreate}
            />

            <section className="records" aria-labelledby="records-title">
              <div className="records__header">
                <h2 className="records__title" id="records-title">
                  <span className="records__mark" aria-hidden="true" />
                  <span className="records__title-text">Mis registros.</span>
                </h2>
                <div className="records__actions">
                  <Button
                    className="records__create records__create--project"
                    type="button"
                    disabled={loading || Boolean(loadError)}
                    onClick={openProjectForm}
                  >
                    <Plus aria-hidden="true" size={16} strokeWidth={2.5} />
                    Nuevo proyecto
                  </Button>
                  <Button
                    className="records__create"
                    type="button"
                    disabled={loading || Boolean(loadError)}
                    onClick={openCreateForm}
                  >
                    <Plus aria-hidden="true" size={16} strokeWidth={2.5} />
                    Nuevo registro
                  </Button>
                </div>
              </div>

              <StatusSummary counts={counts} activeStatus={status} onToggle={handleStatusToggle} />
              <TimeEntryFilters
                projects={projects}
                query={query}
                projectId={projectId}
                status={status}
                sort={sort}
                onQueryChange={handleQueryChange}
                onProjectChange={handleProjectChange}
                onStatusChange={handleStatusFilterChange}
                onSortChange={setSort}
              />
              <div className="records__list" ref={listRef}>
                <TimeEntryList
                  entries={pagedEntries}
                  projectsById={projectsById}
                  emptyMessage={emptyMessage}
                  onStatusChange={handleStatusChange}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                />
              </div>
              <Pagination
                page={currentPage}
                total={visibleEntries.length}
                pageSize={safePageSize}
                onPageChange={setPage}
              />
            </section>
          </div>
        </main>
      </div>

      {formOpen ? (
        <EntryForm
          projects={projects}
          entry={formEntry}
          saving={formSaving}
          error={formError}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      ) : null}

      {projectFormOpen ? (
        <ProjectForm
          saving={projectSaving}
          error={projectError}
          onClose={closeProjectForm}
          onSubmit={handleProjectSubmit}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(entryToDelete)}
        title="Eliminar registro"
        message={entryToDelete ? `¿Eliminar “${entryToDelete.entry_title}”?` : ""}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        confirming={deleting}
        confirmingLabel="Eliminando"
        error={deleteError}
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteDialog}
      />
    </PaperBackground>
  )
}

export default Dashboard
