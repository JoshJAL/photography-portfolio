import { createFileRoute, Link } from '@tanstack/react-router'
import manifest from '#/data/photos-manifest.json'
import type { PhotoManifest } from '#/types/photos'
import { FeaturedStrip } from '#/components/FeaturedStrip'
import { TiltCard } from '#/components/TiltCard'

const data = manifest as PhotoManifest

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
	const latestYear = data.years[0]
	const latestMonth = latestYear?.months[0]

	return (
		<main className="page-wrap px-4 pb-8 pt-14">
			<TiltCard className="rounded-2xl" tiltMax={4} scale={1.01}>
				<section className="glass-card glass-edge rise-in relative overflow-hidden rounded-2xl px-6 py-10 sm:px-10 sm:py-14">
					<div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,95,92,0.24),transparent_66%)]" />
					<div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(36,123,160,0.16),transparent_66%)]" />
					<p className="kicker mb-3">Photography Portfolio</p>
					<h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-white sm:text-6xl">
						Moments captured, stories told.
					</h1>
					<p className="mb-8 max-w-2xl text-base text-white/70 sm:text-lg">
						A curated collection of work organized by month and year.
						Browse through the archive to explore each chapter.
					</p>
					<div className="flex flex-wrap gap-3">
						<Link
							to="/archive"
							className="rounded-xl border border-bittersweet/20 bg-bittersweet/50 px-5 py-2.5 text-sm font-semibold text-white no-underline pop liquid-blur transition hover:-translate-y-0.5 hover:bg-naples-yellow/50 hover:border-naples-yellow/20"
						>
							Browse the Archive
						</Link>
						<Link
							to="/about"
							className="rounded-xl border border-verdigris/20 bg-verdigris/20 px-5 py-2.5 text-sm font-semibold text-white/80 no-underline pop liquid-blur transition hover:-translate-y-0.5 hover:bg-verdigris/30 hover:text-white"
						>
							About the Work
						</Link>
					</div>
				</section>
			</TiltCard>

			{latestMonth && latestYear && (
				<section className="rise-in mt-10" style={{ animationDelay: '120ms' }}>
					<div className="mb-4 flex items-baseline justify-between">
						<div>
							<p className="kicker mb-1">Latest</p>
							<h2 className="display-title text-2xl font-bold text-white">
								{latestMonth.label} {latestYear.year}
							</h2>
						</div>
						<Link
							to="/archive/$year/$month"
							params={{
								year: String(latestYear.year),
								month: latestMonth.month,
							}}
							search={{ photo: undefined }}
							className="text-sm font-semibold text-verdigris no-underline hover:text-naples-yellow"
						>
							View all &rarr;
						</Link>
					</div>
					<FeaturedStrip
						photos={latestMonth.photos}
						year={latestYear.year}
						month={latestMonth.month}
					/>
				</section>
			)}
		</main>
	)
}
