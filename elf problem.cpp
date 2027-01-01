#include <stdio.h>

#define MAXN 200005
#define MAXS (1 << 20)
#define INF 1000000000

int a[MAXN], b[MAXN];
int cnt[MAXS], dp[MAXS];

int main() {
    int t;
    scanf("%d", &t);

    while (t--) {
        int n, k;
        scanf("%d %d", &n, &k);

        int size = 1 << k;

        for (int i = 0; i < size; i++) {
            cnt[i] = 0;
            dp[i] = INF;
        }

        for (int i = 0; i < n; i++)
            scanf("%d", &a[i]);

        for (int i = 0; i < n; i++)
            scanf("%d", &b[i]);

        for (int i = 0; i < n; i++) {
            cnt[a[i]]++;
            cnt[b[i]]++;
            cnt[a[i] | b[i]]--;
        }

        for (int j = 0; j < k; j++) {
            for (int mask = 0; mask < size; mask++) {
                if (mask & (1 << j))
                    cnt[mask] += cnt[mask ^ (1 << j)];
            }
        }

        dp[0] = 0;

        for (int mask = 0; mask < size; mask++) {
            for (int j = 0; j < k; j++) {
                if (!(mask & (1 << j))) {
                    int next = mask | (1 << j);
                    int cost = dp[mask] + n - cnt[mask];

                    if (cost < dp[next])
                        dp[next] = cost;
                }
            }
        }

        printf("%d\n", dp[size - 1]);
    }

    return 0;
}