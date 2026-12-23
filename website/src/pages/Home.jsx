import { Link } from "react-router-dom";
import { getCatalog } from "../data/loadCatalog";

export default function Home() {
  const catalog = getCatalog();

  return (
    <div>
      <div className="kicker">Reference</div>
      <h1>Striver A2Z DSA Sheet</h1>
      <p className="lede">
        {catalog.total} problems from this repository, arranged in the original topic order.
        Each page keeps the sheet statement and C++ code, then adds practice links, a
        walkthrough, a diagram, and verified complexity.
      </p>
      <table className="topic-table">
        <thead>
          <tr>
            <th>Topic</th>
            <th>Problems</th>
          </tr>
        </thead>
        <tbody>
          {catalog.topics.map((topic) => (
            <tr key={topic.id}>
              <td>
                <Link to={`/topic/${topic.id}`}>{topic.title}</Link>
              </td>
              <td>{topic.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
