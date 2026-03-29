import { useCallback, useEffect, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Photo } from '#/types/photos'

type LightboxProps = {
	photos: Photo[]
	initialIndex: number
	onClose: () => void
}

export function Lightbox({ photos, initialIndex, onClose }: LightboxProps) {
	const [currentIndex, setCurrentIndex] = useState(initialIndex)
	const [isLoaded, setIsLoaded] = useState(false)
	const backdropRef = useRef<HTMLDivElement>(null)

	const photo = photos[currentIndex]
	const total = photos.length

	const goNext = useCallback(() => {
		setIsLoaded(false)
		setCurrentIndex((i) => (i + 1) % total)
	}, [total])

	const goPrev = useCallback(() => {
		setIsLoaded(false)
		setCurrentIndex((i) => (i - 1 + total) % total)
	}, [total])

	// Keyboard navigation
	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') onClose()
			if (e.key === 'ArrowRight') goNext()
			if (e.key === 'ArrowLeft') goPrev()
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [onClose, goNext, goPrev])

	// Lock body scroll
	useEffect(() => {
		const original = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = original
		}
	}, [])

	// Preload adjacent images
	useEffect(() => {
		const preload = (index: number) => {
			const img = new Image()
			img.src = photos[index].src
		}
		preload((currentIndex + 1) % total)
		preload((currentIndex - 1 + total) % total)
	}, [currentIndex, photos, total])

	function handleBackdropClick(e: React.MouseEvent) {
		if (e.target === backdropRef.current) onClose()
	}

	return (
		<div
			ref={backdropRef}
			onClick={handleBackdropClick}
			className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 liquid-blur"
			role="dialog"
			aria-modal="true"
			aria-label={`Photo ${currentIndex + 1} of ${total}`}
		>
			{/* Close button */}
			<button
				type="button"
				onClick={onClose}
				className="lightbox-nav-btn absolute right-4 top-4"
				aria-label="Close lightbox"
			>
				<X size={24} />
			</button>

			{/* Previous button */}
			{total > 1 && (
				<button
					type="button"
					onClick={goPrev}
					className="lightbox-nav-btn absolute left-4 top-1/2 -translate-y-1/2"
					aria-label="Previous photo"
				>
					<ChevronLeft size={24} />
				</button>
			)}

			{/* Photo */}
			<img
				key={photo.src}
				src={photo.src}
				alt={photo.filename}
				onLoad={() => setIsLoaded(true)}
				className={`max-h-[85vh] max-w-[90vw] object-contain transition-opacity duration-300 ${
					isLoaded ? 'opacity-100' : 'opacity-0'
				}`}
			/>

			{/* Next button */}
			{total > 1 && (
				<button
					type="button"
					onClick={goNext}
					className="lightbox-nav-btn absolute right-4 top-1/2 -translate-y-1/2"
					aria-label="Next photo"
				>
					<ChevronRight size={24} />
				</button>
			)}

			{/* Info bar */}
			<div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/12 px-4 py-1.5 text-sm text-white/70 liquid-blur">
				{currentIndex + 1} of {total}
			</div>
		</div>
	)
}
