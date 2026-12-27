import { Go } from "@/components/Motion";
export default function NotFound() {
  return <div className="page"><header className="page-head"><h1>Nothing under this lid</h1><p>That page doesn’t exist. The menu does.</p><Go href="/menu/" className="btn btn-butter">Open the menu</Go></header></div>;
}
