namespace Commons.Helper
{
    public static class NumericIdList
    {
        public static int[] Parse(string? value)
        {
            if (string.IsNullOrWhiteSpace(value)) return Array.Empty<int>();

            var parts = value.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length == 0) return Array.Empty<int>();

            var ids = new int[parts.Length];
            for (var i = 0; i < parts.Length; i++)
            {
                if (!int.TryParse(parts[i], out ids[i]) || ids[i] <= 0)
                    return Array.Empty<int>();
            }

            return ids.Distinct().ToArray();
        }
    }
}
