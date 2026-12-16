// Owner: Dev 4. Jira: US9 FE. Props: request (RequestOut), onCancelled(updatedRequest)
export default function CancelButton({ request, onCancelled }) {
  const active = request.status === "Assigned" || request.status === "En route";
  if (!active) return null;
  // TODO (Dev 4): confirm dialog → cancelRequest(request.id) → onCancelled(result);
  //               show errorMessage(err) on failure
  return <button disabled title="TODO Dev 4">Cancel request</button>;
}
