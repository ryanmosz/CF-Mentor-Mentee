# Capital Factory POC - Development Docker Configuration
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies for sharp and other native modules
RUN apk add --no-cache libc6-compat

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port 6001 (avoiding conflicts with 3000, 4000, 5000, 7000)
EXPOSE 6001

# Set environment variables for development
ENV NODE_ENV=development
ENV PORT=6001
ENV NEXT_TELEMETRY_DISABLED=1

# Start the development server with hot reload
CMD ["npm", "run", "dev", "--", "--port", "6001"]
