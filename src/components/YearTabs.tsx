type YearTabsProps = {
	years: number[]
	activeYear: number
	onSelect: (year: number) => void
}

export function YearTabs({ years, activeYear, onSelect }: YearTabsProps) {
	return (
		<div className="flex flex-wrap gap-2">
			{years.map((year) => (
				<button
					key={year}
					type="button"
					onClick={() => onSelect(year)}
					className={`rounded-xl border px-4 py-2 text-sm font-semibold transition liquid-blur pop hover:-translate-y-0.5 ${
						year === activeYear
							? 'border-bittersweet/30 bg-bittersweet/50 text-white'
							: 'border-verdigris/20 bg-verdigris/20 text-white/70 hover:text-white hover:bg-verdigris/30'
					}`}
				>
					{year}
				</button>
			))}
		</div>
	)
}
