import { Link } from '@tanstack/react-router'
import type { MonthEntry } from '#/types/photos'
import { TiltCard } from './TiltCard'

type MonthRowProps = {
	year: number
	entry: MonthEntry
	isLatest: boolean
}

export function MonthRow({ year, entry, isLatest }: MonthRowProps) {
	const previewPhotos = entry.photos.slice(0, 4)

	return (
		<TiltCard className="rounded-2xl" tiltMax={6} scale={1.02}>
			<Link
				to="/archive/$year/$month"
				params={{ year: String(year), month: entry.month }}
				search={{ photo: undefined }}
				className="glass-card glass-edge flex items-center gap-4 rounded-2xl p-4 no-underline"
			>
				<span
					className={`w-24 text-sm font-bold ${isLatest ? 'text-bittersweet' : 'text-white'}`}
				>
					{entry.label}
				</span>
				<span className="text-xs text-white/50">
					{entry.count} photo{entry.count !== 1 ? 's' : ''}
				</span>
				<div className="ml-auto flex gap-1.5">
					{previewPhotos.map((photo) => (
						<div
							key={photo.filename}
							className="h-8 w-8 overflow-hidden rounded-md"
						>
							<img
								src={photo.thumb}
								alt=""
								className="h-full w-full object-cover"
								loading="lazy"
							/>
						</div>
					))}
				</div>
			</Link>
		</TiltCard>
	)
}
