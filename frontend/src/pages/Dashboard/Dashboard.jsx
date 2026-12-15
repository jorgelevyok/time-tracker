import { Plus } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import Button from "../../components/form/Button/Button.jsx"
import Header from "../../components/layout/Header/Header.jsx"
import Pagination from "../../components/ui/Pagination/Pagination.jsx"
import DashboardHeading from "./components/DashboardHeading/DashboardHeading.jsx"
import DashboardStats from "./components/DashboardStats/DashboardStats.jsx"
import StatusSummary from "./components/StatusSummary/StatusSummary.jsx"
import TimeEntryFilters from "./components/TimeEntryFilters/TimeEntryFilters.jsx"
import TimeEntryList from "./components/TimeEntryList/TimeEntryList.jsx"
import Timer from "./components/Timer/Timer.jsx"
import PaperBackground from "../../components/ui/PaperBackground/PaperBackground.jsx"
import { STATUS_FILTER_ALL } from "../../constants/entryStatus.js"
import { ENTRY_SORT } from "../../constants/entrySort.js"
import { currentUser } from "../../data/currentUser.js"
import { projects } from "../../data/projects.js"
import { timeEntries } from "../../data/timeEntries.js"
import { countByStatus, filterEntries, minutesInWeek, minutesOnDate, sortEntries } from "../../utils/entries.js"
import { formatCount, formatMinutes } from "../../utils/time.js"
import "./Dashboard.css"

const DESKTOP_QUERY = "(min-width: 861px)"
const MOBILE_PAGE_SIZE = 4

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
  const listRef = useRef(null)
  const [entries, setEntries] = useState(timeEntries)
  const [query, setQuery] = useState("")
  const [projectId, setProjectId] = useState("")
  const [status, setStatus] = useState(STATUS_FILTER_ALL)
  const [sort, setSort] = useState(ENTRY_SORT.STATUS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(MOBILE_PAGE_SIZE)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const today = useMemo(() => new Date(), [])

  const projectsById = useMemo(
    () => new Map(projects.map((project) => [project.public_id, project])),
    [],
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

  function handleStatusChange(publicId, nextStatus) {
    setEntries((current) =>
      current.map((entry) =>
        entry.public_id === publicId
          ? { ...entry, status: nextStatus, updated_at: new Date().toISOString() }
          : entry,
      ),
    )
  }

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

  return (
    <PaperBackground>
      <div className="dashboard">
        <Header userName={currentUser.name} />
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

          <div className="dashboard__body">
            <Timer projects={projects} />

            <section className="records" aria-labelledby="records-title">
              <div className="records__header">
                <h2 className="records__title" id="records-title">
                  <span className="records__mark" aria-hidden="true" />
                  <span className="records__title-text">Mis registros.</span>
                </h2>
                <Button className="records__create" type="button">
                  <Plus aria-hidden="true" size={16} strokeWidth={2.5} />
                  Nuevo registro
                </Button>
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
                  onStatusChange={handleStatusChange}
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
    </PaperBackground>
  )
}

export default Dashboard
