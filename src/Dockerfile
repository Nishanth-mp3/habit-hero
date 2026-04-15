# Step 1: Use Node image to build the app
FROM node:18-alpine

# Step 2: Set the working directory
WORKDIR /app

# Step 3: Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Step 4: Copy the rest of your code
COPY . .

# Step 5: Start the app
CMD ["npm", "start"]

# Step 6: Expose the port React runs on
EXPOSE 3000