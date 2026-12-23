CREATE TABLE "login_attempt" (
	"key" text PRIMARY KEY NOT NULL,
	"failures" integer NOT NULL,
	"last_failure" bigint NOT NULL,
	"locked_until" bigint NOT NULL
);
