import { useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { getCatalog } from "./data/loadCatalog";
import Home from "./pages/Home";
import Topic from "./pages/Topic";
import Question from "./pages/Question";
import Search from "./pages/Search";

export default function App() {
  const catalog = getCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  function onSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <strong>A2Z DSA Sheet</strong>
          <span>{catalog.total} problems</span>
        </Link>
        <form onSubmit={onSearch}>
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems"
            aria-label="Search problems"
          />
        </form>
        {catalog.topics.map((topic) => (
          <div className="nav-topic" key={topic.id}>
            <NavLink to={`/topic/${topic.id}`} onClick={() => setOpen(false)}>
              <span>{topic.title}</span>
              <small>{topic.count}</small>
            </NavLink>
            <div className="nav-sub">
              {topic.subtopics.map((sub) => (
                <span key={sub.name}>{sub.name}</span>
              ))}
            </div>
          </div>
        ))}
      </aside>
      <main className="main">
        <button className="menu-toggle" type="button" onClick={() => setOpen((v) => !v)}>
          Contents
        </button>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/topic/:topicId" element={<Topic />} />
          <Route path="/question/:questionId" element={<Question />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </main>
    </div>
  );
}
