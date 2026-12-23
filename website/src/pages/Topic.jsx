import { Link, useParams } from "react-router-dom";
import { getCatalog, getTopic } from "../data/loadCatalog";

export default function Topic() {
  const { topicId } = useParams();
  const catalog = getCatalog();
  const topic = getTopic(topicId);

  if (!topic) return <p>Topic not found.</p>;

  return (
    <div>
      <div className="kicker">Topic</div>
      <h1>{topic.title}</h1>
      <p className="lede">{topic.count} problems in this folder of the sheet.</p>
      {topic.gaps?.length ? (
        <div className="note">
          Numbering gaps in this repository: {topic.gaps.join(", ")}. Those files are not present
          in the sheet folder.
        </div>
      ) : null}
      {topic.subtopics.map((sub) => (
        <section key={sub.name}>
          <h2>{sub.name}</h2>
          <table className="question-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Problem</th>
              </tr>
            </thead>
            <tbody>
              {sub.ids.map((id) => {
                const q = catalog.questions.find((item) => item.id === id);
                return (
                  <tr key={id}>
                    <td>{String(q.number).padStart(2, "0")}</td>
                    <td>
                      <Link to={`/question/${q.id}`}>{q.title}</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
