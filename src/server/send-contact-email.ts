import { createServerFn } from '@tanstack/react-start'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type ContactFormData = {
	name: string
	email: string
	message: string
}

export const sendContactEmail = createServerFn({ method: 'POST' })
	.inputValidator((data: unknown): ContactFormData => {
		const d = data as Record<string, unknown>
		const name = String(d.name ?? '').trim()
		const email = String(d.email ?? '').trim()
		const message = String(d.message ?? '').trim()

		if (!name) throw new Error('Name is required')
		if (!email || !email.includes('@')) throw new Error('Valid email is required')
		if (!message) throw new Error('Message is required')

		return { name, email, message }
	})
	.handler(async ({ data }) => {
		const { name, email, message } = data

		const { error } = await resend.emails.send({
			from: 'Portfolio Contact <onboarding@resend.dev>',
			to: process.env.CONTACT_EMAIL ?? 'hello@example.com',
			replyTo: email,
			subject: `Portfolio contact from ${name}`,
			text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
		})

		if (error) {
			throw new Error('Failed to send email. Please try again.')
		}

		return { success: true }
	})
