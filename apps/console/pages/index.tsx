
import useSWR from "swr";
const fetcher = (url:string) => fetch(url).then(r=>r.json());

export default function Home(){
  const { data } = useSWR("/api/health", fetcher);
  return (
    <main style={{padding:24,fontFamily:"ui-sans-serif"}}>
      <h1>Orchestration Console (MVP)</h1>
      <p>Backend health: {data ? JSON.stringify(data) : "…"}</p>
      <section>
        <h2>Coming soon</h2>
        <ul>
          <li>Connections manager</li>
          <li>Flow canvas</li>
          <li>Run traces & cost</li>
        </ul>
      </section>
    </main>
  );
}
