import { Link, useParams } from "react-router-dom";
import CodeBlock from "../components/CodeBlock";
import Diagram from "../components/Diagram";
import { getCatalog, getQuestion } from "../data/loadCatalog";

export default function Question() {
  const { questionId } = useParams();
  const catalog = getCatalog();
  const question = getQuestion(questionId);

  if (!question) return <p>Question not found.</p>;

  const index = catalog.questions.findIndex((q) => q.id === question.id);
  const prev = catalog.questions[index - 1];
  const next = catalog.questions[index + 1];

  return (
    <article>
      <div className="kicker">
        {question.topicTitle} / {question.subtopic}
      </div>
      <h1>
        {String(question.number).padStart(2, "0")}. {question.title}
      </h1>

      <h2>Practice links</h2>
      {question.links?.length ? (
        <div className="links">
          {question.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
        </div>
      ) : (
        <p>No public practice link was confirmed for this problem.</p>
      )}

      <h2>Problem statement</h2>
      {question.incomplete ? (
        <div className="note">
          The sheet file for this problem is incomplete. The statement and any missing study
          notes below are filled from the same problem so the page can still be used for revision.
        </div>
      ) : null}
      <div className="statement">{question.statement}</div>

      <h2>Sheet approach</h2>
      <div className="prose">{question.approach || "The sheet file does not include a separate approach section."}</div>

      <h2>Explanation</h2>
      <div className="prose">{question.explanation}</div>
      <Diagram slides={question.slides} />

      <h2>Code</h2>
      <p className="lede">Source file: {question.path}</p>
      {(question.solutions || [{ name: "Solution", code: question.code }]).map((sol) => (
        <section key={sol.name}>
          {question.solutions?.length > 1 ? <h3>{sol.name}</h3> : null}
          <CodeBlock code={sol.code} />
          {question.solutions?.length > 1 ? (
            <table className="complexity-table">
              <tbody>
                <tr>
                  <th>Time</th>
                  <td>{sol.time || question.time}</td>
                </tr>
                <tr>
                  <th>Space</th>
                  <td>{sol.space || question.space}</td>
                </tr>
              </tbody>
            </table>
          ) : null}
        </section>
      ))}

      <h2>Code walkthrough</h2>
      <div className="prose">{question.walkthrough}</div>

      <h2>Complexity</h2>
      <table className="complexity-table">
        <tbody>
          <tr>
            <th>Time</th>
            <td>{question.time}</td>
          </tr>
          <tr>
            <th>Space</th>
            <td>{question.space}</td>
          </tr>
        </tbody>
      </table>
      <div className="prose">{question.complexityNote}</div>
      {question.sheetComplexityNote ? <div className="note">{question.sheetComplexityNote}</div> : null}

      <nav className="pager">
        {prev ? <Link to={`/question/${prev.id}`}>Previous: {prev.title}</Link> : <span />}
        {next ? <Link to={`/question/${next.id}`}>Next: {next.title}</Link> : <span />}
      </nav>
    </article>
  );
}
