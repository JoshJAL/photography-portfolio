import type { Photo } from '#/types/photos'
import { TiltImage } from './TiltImage'

type PhotoGridProps = {
	photos: Photo[]
	onPhotoClick: (index: number) => void
}

export function PhotoGrid({ photos, onPhotoClick }: PhotoGridProps) {
	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
			{photos.map((photo, index) => (
				<TiltImage
					key={photo.filename}
					src={photo.thumb}
					alt={photo.filename}
					width={photo.width}
					height={photo.height}
					className="glass-edge rounded-xl border border-verdigris/15"
					onClick={() => onPhotoClick(index)}
				/>
			))}
		</div>
	)
}
