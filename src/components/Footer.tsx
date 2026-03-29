export default function Footer() {
	const year = new Date().getFullYear()

	return (
		<footer className="mt-20 border-t border-cerulean/20 bg-cerulean/30 px-4 pb-14 pt-10 liquid-blur pop">
			<div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
				<p className="m-0 text-sm text-white/70">
					&copy; {year} Joshua Levine. All rights reserved.
				</p>
				<p className="kicker m-0">Photography Portfolio</p>
			</div>
		</footer>
	)
}
