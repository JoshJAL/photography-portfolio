import { Link } from '@tanstack/react-router'
import type { Photo } from '#/types/photos'

type FeaturedStripProps = {
	photos: Photo[]
	year: number
	month: string
}

export function FeaturedStrip({ photos, year, month }: FeaturedStripProps) {
	const featured = photos.slice(0, 5)

	return (
		<div className="flex gap-3 overflow-x-auto pb-2">
			{featured.map((photo, index) => (
				<Link
					key={photo.filename}
					to="/archive/$year/$month"
					params={{ year: String(year), month }}
					search={{ photo: index }}
					className="glass-edge flex-shrink-0 overflow-hidden rounded-xl border border-verdigris/15 no-underline transition hover:-translate-y-1"
				>
					<img
						src={photo.thumb}
						alt={photo.filename}
						className="h-40 w-auto object-cover sm:h-52"
						loading="lazy"
						width={photo.width}
						height={photo.height}
					/>
				</Link>
			))}
		</div>
	)
}
