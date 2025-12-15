import os
import django
from django.db import connections

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "Lab.settings")
django.setup()

with connections["postgres"].cursor() as cursor:
    cursor.execute("SELECT 1")
    print(cursor.fetchone())  # 预期 (1,)
