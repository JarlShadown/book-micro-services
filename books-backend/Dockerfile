FROM node:22-alpine

WORKDIR /app

# Copy package.json only (not package-lock.json to force fresh install)
COPY package.json ./

# Install dependencies fresh in the container
RUN npm install

# Copy application code (excluding node_modules via .dockerignore)
COPY . .

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
