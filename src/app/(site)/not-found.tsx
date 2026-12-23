import Link from "next/link"

export default function NotFound() {
  return (
    <section className="page">
      <div className="t">
        <h1>Not here</h1>
        <p className="in">
          This page doesn’t exist, or it moved. <Link href="/writing">Everything I’ve written</Link> is in one place.
        </p>
      </div>
    </section>
  )
}
