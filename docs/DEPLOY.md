# Qdrant 服务部署教程

本插件需要一个可访问的 Qdrant 服务。本文给出两种部署方式：

1. [方式一：自己手动部署](#方式一自己手动部署) —— 复制粘贴命令，几分钟搞定
2. [方式二：让 AI 帮你部署](#方式二让-ai-帮你部署) —— 把现成的提示词发给 AI 助手，由它完成全过程

两种方式殊途同归，装好后回到 DSH 的「设置 → Qdrant 设置」填 Base URL 即可。

---

## 方式一：自己手动部署

### 前提

- 一台能跑 Docker 的机器（本机、家里服务器或云服务器都行）
- 国内网络环境推荐用下面的华为云镜像源，海外机器可直接 `docker pull qdrant/qdrant:v1.18.3`

### 1. 拉取镜像（国内镜像源）

```bash
docker pull swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3
docker tag  swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3  qdrant/qdrant:v1.18.3
```

### 2. 启动服务

```bash
docker run -d \
  --name qdrant \
  --restart unless-stopped \
  -p 6333:6333 \
  -v qdrant_storage:/qdrant/storage \
  qdrant/qdrant:v1.18.3
```

说明：

- `-p 6333:6333`：REST API 端口（本插件用的就是它）；6334 是 gRPC 端口，本插件用不到
- `-v qdrant_storage:/qdrant/storage`：数据落在命名卷里，容器删了数据还在
- `--restart unless-stopped`：机器重启后服务自动拉起

### 3.（可选）设置访问 Token

Qdrant 默认匿名访问。如果服务暴露在公网，强烈建议设置 API Key：

```bash
docker run -d \
  --name qdrant \
  --restart unless-stopped \
  -p 6333:6333 \
  -v qdrant_storage:/qdrant/storage \
  -e QDRANT__SERVICE__API_KEY=<your-api-key> \
  qdrant/qdrant:v1.18.3
```

把 `<your-api-key>` 换成你自己的密钥（任意字符串，建议足够长），之后在插件设置页的「API Token」里填同一个值。

### 4. 验证

浏览器打开 `http://<服务器地址>:6333/dashboard`（会自动跳到 `#/welcome`），能看到 Qdrant 管理界面即部署成功；也可以用 `curl http://<服务器地址>:6333/collections` 验证 API（返回 JSON 即成功）。

### 5. 回到 DSH 配置插件

打开「设置 → Qdrant 设置」：

- **Base URL**：`http://<服务器地址>:6333`
- **API Token**：未设置 Key 就留空；设置了就填
- 点「保存」，再点「测试连接」，看到「连接成功」即可

### 常见问题

| 现象 | 处理 |
| --- | --- |
| 测试连接一直失败 | 先在服务器上 `curl http://127.0.0.1:6333/collections` 确认服务本身活着；云服务器再查安全组是否放行 6333 端口 |
| `curl` 通但插件不通 | Qdrant 1.18+ 默认开启 CORS，一般不是它的问题；若你用的是老版本（< 1.18），需要加 CORS 参数，且注意 1.18 的 CLI 已移除 `--cors-allow-origin`，加了会启动失败 |
| 401 / 403 | 设置页 Token 与服务端 `QDRANT__SERVICE__API_KEY` 不一致，改成一致即可 |

---

## 方式二：让 AI 帮你部署

如果你的 AI 助手能操作你的服务器（SSH 或终端），直接把下面这段提示词整段发给它，按需替换 `<服务器地址>` 等占位符：

```text
请帮我在这台机器上用 Docker 部署一个 Qdrant 向量数据库服务，要求如下：

【镜像与版本】
- 版本固定为 v1.18.3。
- 如果 docker pull qdrant/qdrant:v1.18.3 因网络原因失败，改用华为云镜像源：
  docker pull swr.cn-north-4.myhuaweicloud.com/ddn-k8s/docker.io/qdrant/qdrant:v1.18.3
  然后 docker tag 成 qdrant/qdrant:v1.18.3。

【部署要求】
1. 容器名 qdrant；端口只映射 6333（REST API，客户端插件只用这个端口）。
2. 数据持久化：用命名卷 qdrant_storage 挂载到容器 /qdrant/storage，不要用匿名卷或绑定到临时目录。
3. 自动重启策略 unless-stopped。
4. 设置访问密钥：环境变量 QDRANT__SERVICE__API_KEY=<your-api-key>（<your-api-key> 换成你为我生成的至少 32 位随机字符串，并把这个值告诉我）。
5. 如果机器上已存在同名容器或同端口服务，先向我确认再操作，不要直接删除我已有的数据。

【部署后必须逐项验证并回报结果】
- docker ps 显示容器在跑；
- curl http://127.0.0.1:6333/collections 返回 JSON（如 {"collections":[...]}）；
- 重启容器后数据仍在（在临时集合写入一个测试集合再删除，确认存储卷生效）；
- 告诉我：Qdrant 的访问地址（http://<服务器地址>:6333）和上面生成的 API Key。

【注意事项】
- 不要改动机器上其他 Docker 容器和系统配置；
- 如果是云服务器，检查防火墙/安全组是否放行了 6333 端口，没放行就提醒我去云控制台加规则（这一步通常需要我在云厂商网页上操作）；
- 全程不要把 API Key 写进任何会提交到代码仓库的文件。

完成后，把「访问地址 + API Key」整理成一段话发给我，我要填进 DSH 的 dsh-qdrant 插件设置页（Base URL 填 http://<服务器地址>:6333，API Token 填这个 Key）。
```

部署完成后，回到 DSH「设置 → Qdrant 设置」填入 AI 回报的地址与 Token，点「保存」和「测试连接」。

> 提示：如果你还想用向量搜索，还需要一个 Embedding 服务（如 bge-m3，1024 维）。这一项同样可以在上面的提示词里追加一段让 AI 一并部署，维度要与你要建的集合一致——插件设置页的「Embedding 服务」卡片就是为它准备的。

---

## 安全提醒

- Token 等凭据只填在 DSH 插件设置页（存在本机 localStorage），**不要**写进任何代码、文档或聊天记录截图。
- 公网部署务必设置 API Key；只在内网用可以留空。
