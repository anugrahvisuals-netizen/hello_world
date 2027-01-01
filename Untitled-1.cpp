#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;

    while (t--) {
        int n, k;
        cin >> n >> k;

        int size = 1 << k;

        vector<int> a(n), b(n);
        vector<int> cnt(size, 0);
        vector<int> dp(size, 1e9);

        for (int i = 0; i < n; i++)
            cin >> a[i];

        for (int i = 0; i < n; i++)
            cin >> b[i];

        for (int i = 0; i < n; i++) {
            cnt[a[i]]++;
            cnt[b[i]]++;
            cnt[a[i] | b[i]]--;
        }

        for (int j = 0; j < k; j++) {
            for (int mask = 0; mask < size; mask++) {
                if (mask & (1 << j)) {
                    cnt[mask] += cnt[mask ^ (1 << j)];
                }
            }
        }

        dp[0] = 0;

        for (int mask = 0; mask < size; mask++) {
            for (int j = 0; j < k; j++) {
                if (!(mask & (1 << j))) {
                    int next = mask | (1 << j);

                    dp[next] = min(dp[next],
                                   dp[mask] + n - cnt[mask]);
                }
            }
        }

        cout << dp[size - 1] << '\n';
    }

    return 0;
}