import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Mail, Github, Instagram, ExternalLink } from 'lucide-react'
import { sendContactEmail } from '#/server/send-contact-email'
import { TiltCard } from '#/components/TiltCard'

export const Route = createFileRoute('/contact')({ component: ContactPage })

type FormStatus = 'idle' | 'sending' | 'success' | 'error'

function ContactPage() {
	const [status, setStatus] = useState<FormStatus>('idle')
	const [errorMessage, setErrorMessage] = useState('')

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault()
		setStatus('sending')
		setErrorMessage('')

		const formData = new FormData(e.currentTarget)
		const name = formData.get('name') as string
		const email = formData.get('email') as string
		const message = formData.get('message') as string

		try {
			await sendContactEmail({ data: { name, email, message } })
			setStatus('success')
		} catch (err) {
			setStatus('error')
			setErrorMessage(
				err instanceof Error ? err.message : 'Something went wrong.'
			)
		}
	}

	return (
		<main className="page-wrap px-4 pb-8 pt-14">
			<section className="rise-in mb-8">
				<p className="kicker mb-3">Contact</p>
				<h1 className="display-title mb-3 text-4xl font-bold text-white sm:text-5xl">
					Get in touch
				</h1>
			</section>

			<div className="grid gap-6 md:grid-cols-2">
				<TiltCard className="rounded-2xl" tiltMax={6} scale={1.02}>
					<section className="glass-card glass-edge rise-in rounded-2xl p-6" style={{ animationDelay: '80ms' }}>
						<h2 className="mb-4 text-lg font-bold text-white">Connect</h2>
						<p className="mb-6 text-sm text-white/70">
							Available for collaboration, prints, and commissions.
							Feel free to reach out through any channel.
						</p>

						<div className="flex flex-col gap-3">
							<a
								href="mailto:hello@example.com"
								className="flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20"
							>
								<Mail size={18} className="text-verdigris" />
								hello@example.com
							</a>
							<a
								href="https://instagram.com"
								target="_blank"
								rel="noreferrer"
								className="flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20"
							>
								<Instagram size={18} className="text-verdigris" />
								Instagram
								<ExternalLink size={14} className="ml-auto text-white/30" />
							</a>
							<a
								href="https://github.com"
								target="_blank"
								rel="noreferrer"
								className="flex items-center gap-3 rounded-xl border border-verdigris/15 bg-verdigris/10 p-3 text-sm text-white no-underline transition hover:bg-verdigris/20"
							>
								<Github size={18} className="text-verdigris" />
								GitHub
								<ExternalLink size={14} className="ml-auto text-white/30" />
							</a>
						</div>
					</section>
				</TiltCard>

				<TiltCard className="rounded-2xl" tiltMax={6} scale={1.02}>
					<section className="glass-card glass-edge rise-in rounded-2xl p-6" style={{ animationDelay: '160ms' }}>
						{status === 'success' ? (
							<div className="flex flex-col items-center justify-center py-8 text-center">
								<div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-verdigris/20">
									<Mail size={28} className="text-verdigris" />
								</div>
								<h2 className="mb-2 text-lg font-bold text-white">
									Message sent
								</h2>
								<p className="text-sm text-white/70">
									Thanks for reaching out. I'll get back to you soon.
								</p>
							</div>
						) : (
							<form onSubmit={handleSubmit} className="flex flex-col gap-4">
								<h2 className="mb-1 text-lg font-bold text-white">
									Send a message
								</h2>

								<div>
									<label
										htmlFor="name"
										className="mb-1 block text-xs font-semibold text-white/60"
									>
										Name
									</label>
									<input
										id="name"
										name="name"
										type="text"
										required
										className="w-full rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none liquid-blur"
										placeholder="Your name"
									/>
								</div>

								<div>
									<label
										htmlFor="email"
										className="mb-1 block text-xs font-semibold text-white/60"
									>
										Email
									</label>
									<input
										id="email"
										name="email"
										type="email"
										required
										className="w-full rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none liquid-blur"
										placeholder="you@example.com"
									/>
								</div>

								<div>
									<label
										htmlFor="message"
										className="mb-1 block text-xs font-semibold text-white/60"
									>
										Message
									</label>
									<textarea
										id="message"
										name="message"
										required
										rows={5}
										className="w-full resize-none rounded-xl border border-verdigris/20 bg-verdigris/10 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-bittersweet/40 focus:outline-none liquid-blur"
										placeholder="What's on your mind?"
									/>
								</div>

								{status === 'error' && (
									<p className="text-sm text-bittersweet">{errorMessage}</p>
								)}

								<button
									type="submit"
									disabled={status === 'sending'}
									className="rounded-xl border border-bittersweet/20 bg-bittersweet/50 px-5 py-2.5 text-sm font-semibold text-white pop liquid-blur transition hover:-translate-y-0.5 hover:bg-naples-yellow/50 hover:border-naples-yellow/20 disabled:opacity-50 disabled:hover:translate-y-0"
								>
									{status === 'sending' ? 'Sending...' : 'Send Message'}
								</button>
							</form>
						)}
					</section>
				</TiltCard>
			</div>
		</main>
	)
}
