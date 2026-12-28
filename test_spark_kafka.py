from pyspark.sql import SparkSession

print("Starting Spark with Kafka connector...", flush=True)

spark = (
    SparkSession.builder
    .master("local[2]")
    .appName("FinGuard-Kafka-Diagnostic")
    .config("spark.driver.host", "127.0.0.1")
    .config("spark.driver.bindAddress", "127.0.0.1")
    .config("spark.ui.enabled", "false")
    .config(
        "spark.jars.packages",
        "org.apache.spark:spark-sql-kafka-0-10_2.13:4.0.1"
    )
    .getOrCreate()
)

print("Spark + Kafka connector OK", flush=True)
print("Test result:", spark.range(5).count(), flush=True)

spark.stop()
print("Spark stopped successfully.", flush=True)
