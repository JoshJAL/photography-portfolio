import { Link } from '@tanstack/react-router'
import {
	Camera,
	FileText,
	MessageSquare,
	Mail,
	Github,
	Instagram,
} from 'lucide-react'

const EMAIL = 'joshuaalexanderlevine@gmail.com'

const links = [
	{
		href: '/archive',
		icon: Camera,
		label: 'Archive',
		internal: true,
	},
	{
		href: '/about',
		icon: FileText,
		label: 'About',
		internal: true,
	},
	{
		href: '/contact',
		icon: MessageSquare,
		label: 'Contact',
		internal: true,
	},
	{
		href: `mailto:${EMAIL}`,
		icon: Mail,
		label: 'Email',
		internal: false,
	},
	{
		href: 'https://github.com/JoshJAL',
		icon: Github,
		label: 'GitHub',
		internal: false,
	},
	{
		href: 'https://www.instagram.com/mygovtnamej/',
		icon: Instagram,
		label: 'Instagram',
		internal: false,
	},
]

export default function Footer() {
	return (
		<footer className="mt-20 flex w-full flex-col gap-5 border-t border-t-dark-cyan/20 bg-dark-cyan/50 p-5 text-dark-purple pop liquid-blur">
			<p className="text-center text-sm">
				&copy; {new Date().getFullYear()} Joshua Levine
			</p>
			<nav className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-5">
				{links.map((link) => {
					const Icon = link.icon
					return link.internal ? (
						<Link
							key={link.href}
							to={link.href}
							className="w-fit text-dark-purple no-underline gradient-underline-dark"
						>
							<div className="flex items-center gap-2">
								<Icon className="h-5 w-5" />
								<p>{link.label}</p>
							</div>
						</Link>
					) : (
						<a
							key={link.href}
							href={link.href}
							target="_blank"
							rel="noreferrer"
							className="w-fit text-dark-purple no-underline gradient-underline-dark"
						>
							<div className="flex items-center gap-2">
								<Icon className="h-5 w-5" />
								<p>{link.label}</p>
							</div>
						</a>
					)
				})}
			</nav>
		</footer>
	)
}
