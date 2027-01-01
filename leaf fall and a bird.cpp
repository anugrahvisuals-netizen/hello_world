#include <stdio.h>

#define MAXN 200005

int a[MAXN], head[MAXN], degree[MAXN];
int to[2 * MAXN], next[2 * MAXN];
int queue[MAXN], parent[MAXN];
int removed[MAXN], ans[MAXN];
int idx;

void addEdge(int u, int v) {
    to[idx] = v;
    next[idx] = head[u];
    head[u] = idx++;
}

int main() {
    int t;
    scanf("%d", &t);

    while (t--) {
        int n;
        scanf("%d", &n);

        idx = 0;

        for (int i = 1; i <= n; i++) {
            scanf("%d", &a[i]);
            head[i] = -1;
            degree[i] = 0;
            removed[i] = 0;
            parent[i] = 0;
        }

        for (int i = 1; i < n; i++) {
            int u, v;
            scanf("%d %d", &u, &v);

            addEdge(u, v);
            addEdge(v, u);

            degree[u]++;
            degree[v]++;
        }

        int front = 0, rear = 0;

        for (int i = 1; i <= n; i++) {
            if (degree[i] == 1 && a[i] < a[to[head[i]]])
                queue[rear++] = i;
        }

        while (front < rear) {
            int u = queue[front++];

            removed[u] = 1;

            for (int e = head[u]; e != -1; e = next[e]) {
                int v = to[e];

                if (removed[v])
                    continue;

                parent[u] = v;
                degree[v]--;

                if (degree[v] == 1) {
                    for (int j = head[v]; j != -1; j = next[j]) {
                        int w = to[j];

                        if (!removed[w]) {
                            if (a[v] < a[w])
                                queue[rear++] = v;
                            break;
                        }
                    }
                }

                break;
            }
        }

        int remaining = n - rear;

        for (int i = 1; i <= n; i++) {
            if (!removed[i])
                ans[i] = remaining;
        }

        for (int i = rear - 1; i >= 0; i--) {
            int u = queue[i];
            ans[u] = ans[parent[u]] + 1;
        }

        for (int i = 1; i <= n; i++)
            printf("%d%c", ans[i], i == n ? '\n' : ' ');
    }

    return 0;
}