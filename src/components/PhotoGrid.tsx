import type { Photo } from '#/types/photos'

type PhotoGridProps = {
	photos: Photo[]
	onPhotoClick: (index: number) => void
}

export function PhotoGrid({ photos, onPhotoClick }: PhotoGridProps) {
	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
			{photos.map((photo, index) => (
				<button
					key={photo.filename}
					type="button"
					onClick={() => onPhotoClick(index)}
					className="glass-edge group relative overflow-hidden rounded-xl border border-verdigris/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-bittersweet/60"
					style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
				>
					<img
						src={photo.thumb}
						alt={photo.filename}
						className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
						loading="lazy"
						width={photo.width}
						height={photo.height}
					/>
					<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
				</button>
			))}
		</div>
	)
}
