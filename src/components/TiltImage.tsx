import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const TILT_STRENGTH = 0.18
const LERP_SPEED = 0.08

interface TiltPlaneProps {
	src: string
	targetRef: React.RefObject<{ x: number; y: number }>
	onReady: () => void
}

function TiltPlane({ src, targetRef, onReady }: TiltPlaneProps) {
	const meshRef = useRef<THREE.Mesh>(null!)
	const { viewport, invalidate } = useThree()
	const texture = useTexture(src)

	useEffect(() => {
		texture.colorSpace = THREE.SRGBColorSpace
		texture.needsUpdate = true
		onReady()
	}, [texture, onReady])

	useFrame(() => {
		const mesh = meshRef.current
		const t = targetRef.current
		if (!mesh || !t) return

		const dx = t.y - mesh.rotation.x
		const dy = t.x - mesh.rotation.y

		mesh.rotation.x += dx * LERP_SPEED
		mesh.rotation.y += dy * LERP_SPEED

		if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
			invalidate()
		}
	})

	return (
		<mesh ref={meshRef}>
			<planeGeometry
				args={[viewport.width * 1.12, viewport.height * 1.12]}
			/>
			<meshStandardMaterial map={texture} toneMapped={false} />
		</mesh>
	)
}

interface TiltImageProps {
	src: string
	alt: string
	width: number
	height: number
	className?: string
	onClick?: () => void
}

export function TiltImage({
	src,
	alt,
	width,
	height,
	className = '',
	onClick,
}: TiltImageProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const targetRef = useRef({ x: 0, y: 0 })
	const [hovered, setHovered] = useState(false)
	const [ready, setReady] = useState(false)
	const unmountTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
	const reducedMotion = useRef(false)

	useEffect(() => {
		reducedMotion.current = window.matchMedia(
			'(prefers-reduced-motion: reduce)'
		).matches
	}, [])

	const handlePointerEnter = useCallback(() => {
		if (reducedMotion.current) return
		clearTimeout(unmountTimer.current)
		setHovered(true)
	}, [])

	const handlePointerMove = useCallback(
		(e: React.PointerEvent) => {
			if (reducedMotion.current) return
			const el = containerRef.current
			if (!el) return
			const rect = el.getBoundingClientRect()
			const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
			const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
			targetRef.current.x = nx * TILT_STRENGTH
			targetRef.current.y = -ny * TILT_STRENGTH
		},
		[]
	)

	const handlePointerLeave = useCallback(() => {
		targetRef.current.x = 0
		targetRef.current.y = 0
		unmountTimer.current = setTimeout(() => {
			setHovered(false)
			setReady(false)
		}, 600)
	}, [])

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault()
				onClick?.()
			}
		},
		[onClick]
	)

	return (
		<div
			ref={containerRef}
			className={`group relative cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-bittersweet/60 ${className}`}
			style={{ aspectRatio: `${width} / ${height}` }}
			onPointerEnter={handlePointerEnter}
			onPointerMove={handlePointerMove}
			onPointerLeave={handlePointerLeave}
			onClick={onClick}
			onKeyDown={handleKeyDown}
			role="button"
			tabIndex={0}
		>
			<img
				src={src}
				alt={alt}
				className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
				style={{ opacity: ready ? 0 : 1 }}
				loading="lazy"
				width={width}
				height={height}
			/>

			{hovered && (
				<div
					className="absolute inset-0"
					style={{
						opacity: ready ? 1 : 0,
						transition: 'opacity 200ms ease',
					}}
				>
					<Canvas
						frameloop="demand"
						dpr={[1, 2]}
						camera={{ position: [0, 0, 2.8], fov: 40 }}
						gl={{ antialias: false, alpha: true }}
					>
						<ambientLight intensity={1} />
						<pointLight position={[2, 2, 3]} intensity={0.3} />
						<Suspense fallback={null}>
							<TiltPlane
								src={src}
								targetRef={targetRef}
								onReady={() => setReady(true)}
							/>
						</Suspense>
					</Canvas>
				</div>
			)}
		</div>
	)
}
