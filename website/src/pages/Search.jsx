import { Link, useSearchParams } from "react-router-dom";
import { searchQuestions } from "../data/loadCatalog";

export default function Search() {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const results = searchQuestions(query);

  return (
    <div>
      <div className="kicker">Search</div>
      <h1>Results for “{query}”</h1>
      <p className="lede">{results.length} matching problems.</p>
      <table className="question-table">
        <thead>
          <tr>
            <th>Topic</th>
            <th>Problem</th>
          </tr>
        </thead>
        <tbody>
          {results.map((q) => (
            <tr key={q.id}>
              <td>{q.topicTitle}</td>
              <td>
                <Link to={`/question/${q.id}`}>{q.title}</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
