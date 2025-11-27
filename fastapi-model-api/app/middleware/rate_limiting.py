from fastapi import FastAPI, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
import time
from collections import defaultdict
from typing import Dict, List


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    A simple rate-limiting middleware for FastAPI.
    Limits the number of requests per client IP within a defined time window.
    """

    def __init__(self, app: FastAPI, max_requests: int = 10, window_seconds: int = 60):
        """
        :param app: FastAPI application instance
        :param max_requests: Maximum allowed requests per window
        :param window_seconds: Time window duration in seconds
        """
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.rate_limit_records: Dict[str, List[float]] = defaultdict(list)

    async def log_message(self, message: str):
        print(message)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        current_time = time.time()
        path = request.url.path

        # Clean up old timestamps
        request_times = [
            t for t in self.rate_limit_records[client_ip]
            if current_time - t < self.window_seconds
        ]
        self.rate_limit_records[client_ip] = request_times

        # Check rate limit
        if len(request_times) >= self.max_requests:
            await self.log_message(f"Rate limit exceeded for {client_ip} on {path}")
            return Response(
                content="Rate limit exceeded. Please try again later.",
                status_code=429
            )

        # Record current request
        self.rate_limit_records[client_ip].append(current_time)

        # Log request
        await self.log_message(f"Request from {client_ip} to {path}")

        # Process request
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time

        # Add custom response headers
        response.headers["X-Process-Time"] = f"{process_time:.4f}s"
        response.headers["X-RateLimit-Limit"] = str(self.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(
            max(0, self.max_requests - len(self.rate_limit_records[client_ip]))
        )

        # Log response
        await self.log_message(f"Response for {path} took {process_time:.4f} seconds")

        return response
