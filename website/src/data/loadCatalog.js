import catalog from "./catalog.json";

export function getCatalog() {
  return catalog;
}

export function getQuestion(id) {
  return catalog.questions.find((q) => q.id === id);
}

export function getTopic(id) {
  return catalog.topics.find((t) => t.id === id);
}

export function searchQuestions(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return catalog.questions.filter((item) => {
    const hay = `${item.title} ${item.topicTitle} ${item.subtopic} ${item.statement}`.toLowerCase();
    return hay.includes(q);
  });
}
