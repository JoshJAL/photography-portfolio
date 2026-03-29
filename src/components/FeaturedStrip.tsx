import { Link } from '@tanstack/react-router'
import type { Photo } from '#/types/photos'
import { TiltCard } from './TiltCard'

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
				<TiltCard
					key={photo.filename}
					className="flex-shrink-0"
					tiltMax={12}
					scale={1.04}
				>
					<Link
						to="/archive/$year/$month"
						params={{ year: String(year), month }}
						search={{ photo: index }}
						className="glass-edge block overflow-hidden rounded-xl border border-verdigris/15 no-underline"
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
				</TiltCard>
			))}
		</div>
	)
}
