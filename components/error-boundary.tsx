'use client'

import { Component, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { EmptyStateCard } from '@/components/ui/empty-state-card'

interface ErrorBoundaryProps {
    children: ReactNode
    fallback?: ReactNode
}

interface ErrorBoundaryState {
    hasError: boolean
    error?: Error
    errorInfo?: React.ErrorInfo
}

/**
 * Error Boundary component for graceful failure handling.
 * Catches JavaScript errors anywhere in the child component tree,
 * logs them, and displays a fallback UI instead of crashing.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
        // Update state so next render shows the fallback UI
        return { hasError: true, error }
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        // Log error to console in development
        if (process.env.NODE_ENV === 'development') {
            console.error('ErrorBoundary caught an error:', error, errorInfo)
        }
        this.setState({ errorInfo })
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: undefined, errorInfo: undefined })
    }

    handleRefresh = () => {
        window.location.reload()
    }

    render() {
        if (this.state.hasError) {
            // Custom fallback or default error UI
            if (this.props.fallback) {
                return this.props.fallback
            }

            return (
                <div className="space-y-4">
                    <EmptyStateCard
                        icon={AlertTriangle}
                        variant="error"
                        title="Something broke"
                        description="Try again, or reload the page."
                        actionLabel="Try again"
                        actionIcon={<RefreshCw className="w-3.5 h-3.5 text-zinc-300" />}
                        onAction={this.handleRetry}
                        secondaryActionLabel="Reload"
                        onSecondaryAction={this.handleRefresh}
                    />
                    {process.env.NODE_ENV === 'development' && this.state.error && (
                        <details className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/50 text-left w-full">
                            <summary className="text-xs font-medium cursor-pointer text-zinc-400">
                                Error Details (Development Only)
                            </summary>
                            <pre className="mt-2 text-xs text-red-400 overflow-auto whitespace-pre-wrap">
                                {this.state.error.toString()}
                                {this.state.errorInfo?.componentStack}
                            </pre>
                        </details>
                    )}
                </div>
            )
        }

        return this.props.children
    }
}

/**
 * HOC to wrap components with error boundary
 */
export function withErrorBoundary<P extends object>(
    WrappedComponent: React.ComponentType<P>,
    fallback?: ReactNode
) {
    return function WithErrorBoundary(props: P) {
        return (
            <ErrorBoundary fallback={fallback}>
                <WrappedComponent {...props} />
            </ErrorBoundary>
        )
    }
}
