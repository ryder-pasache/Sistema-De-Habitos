FROM node:22-alpine AS frontend-build
WORKDIR /workspace/web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-25-alpine AS backend-build
WORKDIR /workspace/api
COPY api/pom.xml .
COPY api/src ./src
COPY --from=frontend-build /workspace/web/dist/web/browser/ ./src/main/resources/static/
RUN mvn -B -DskipTests package

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
COPY --from=backend-build /workspace/api/target/habitos-api-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
