-- CreateTable
CREATE TABLE "foods" (
    "id" SERIAL NOT NULL,
    "food_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "energy_kcal_per_100g" DECIMAL(7,1) NOT NULL,
    "source" TEXT NOT NULL,

    CONSTRAINT "foods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portion_sizes" (
    "id" SERIAL NOT NULL,
    "food_id" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "grams" DECIMAL(7,1) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL,

    CONSTRAINT "portion_sizes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dishes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "kcal_per_serving" DECIMAL(7,1) NOT NULL,
    "source" TEXT NOT NULL,

    CONSTRAINT "dishes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activities" (
    "id" SERIAL NOT NULL,
    "activity_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mets" DECIMAL(4,1) NOT NULL,
    "source" TEXT NOT NULL,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_sessions" (
    "id" SERIAL NOT NULL,
    "memo" TEXT NOT NULL DEFAULT '',
    "weight_kg" DECIMAL(5,1),
    "waist_cm" DECIMAL(5,1),
    "period_days" INTEGER NOT NULL DEFAULT 90,
    "soap_s" TEXT,
    "soap_o" TEXT,
    "soap_a" TEXT,
    "soap_p" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interview_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_items" (
    "id" SERIAL NOT NULL,
    "session_id" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "goal_type" TEXT,
    "meal" TEXT,
    "raw_text" TEXT,
    "food_id" INTEGER,
    "portion_size_id" INTEGER,
    "dish_id" INTEGER,
    "quantity" DECIMAL(6,2),
    "grams" DECIMAL(7,1),
    "package_kcal" DECIMAL(7,1),
    "replace_food_id" INTEGER,
    "replace_dish_id" INTEGER,
    "replace_grams" DECIMAL(7,1),
    "activity_id" INTEGER,
    "minutes" INTEGER,
    "times_per_week" DECIMAL(4,1),

    CONSTRAINT "session_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "foods_food_code_key" ON "foods"("food_code");

-- CreateIndex
CREATE UNIQUE INDEX "activities_activity_code_key" ON "activities"("activity_code");

-- AddForeignKey
ALTER TABLE "portion_sizes" ADD CONSTRAINT "portion_sizes_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "interview_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_portion_size_id_fkey" FOREIGN KEY ("portion_size_id") REFERENCES "portion_sizes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_dish_id_fkey" FOREIGN KEY ("dish_id") REFERENCES "dishes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_replace_food_id_fkey" FOREIGN KEY ("replace_food_id") REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_replace_dish_id_fkey" FOREIGN KEY ("replace_dish_id") REFERENCES "dishes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_items" ADD CONSTRAINT "session_items_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE SET NULL ON UPDATE CASCADE;
