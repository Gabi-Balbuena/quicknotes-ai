'use client'

import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { summarizeNotes } from './actions'

export function SummarizeButton() {
	const [summary, setSummary] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	return (
		<>
			<Button
				variant="secondary"
				disabled={loading}
				onClick={async () => {
					setLoading(true)
					const result = await summarizeNotes()
					if (result.summary) {
						setSummary(result.summary)
					} else {
						setSummary(result.error ?? 'Something went wrong')
					}
					setLoading(false)
				}}
			>
				{loading ? 'Summarizing...' : 'AI Summarize'}
			</Button>

			{summary && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
					<div className="bg-white rounded-lg p-6 w-full max-w-lg space-y-4">
						<h3 className="text-lg font-semibold">AI Summary</h3>
						<p className="text-sm text-gray-700 whitespace-pre-wrap">
							{summary}
						</p>
						<div className="flex justify-end">
							<Button variant="outline" onClick={() => setSummary(null)}>
								Close
							</Button>
						</div>
					</div>
				</div>
			)}
		</>
	)
}
