const {syncFetch, log, renderStar} = require("./util");
const axios = require('axios');
const { HttpsProxyAgent } = require('https-proxy-agent');

module.exports.fetchA = async function(token, type, timeout, category, proxy) {
    let data = []
    let pages = 0
    pages = await this.fetchAction(type, category, token, 1, data, timeout, proxy)
    for (let i = 2; i <= pages; i++) {
      await this.fetchAction(type, category, token, i, data, timeout, proxy)
    }
    return data
  }

module.exports.fetchAction = async function(type, category, token, page, datas, timeout = 10000, proxy){
      let config = {
          timeout: timeout,
          method: 'get',
          maxBodyLength: Infinity,
          url: `https://neodb.social/api/me/shelf/${type}?category=${category}&page=${page}`,
          headers: {
            'Authorization': `Bearer ${token}`
          },
        };
      if (proxy) {
        const proxyUrl = `${proxy.protocol || 'http'}://${proxy.host}:${proxy.port}`;
        config.httpsAgent = new HttpsProxyAgent(proxyUrl);
      }
      let pages = 0;
      await axios.request(config)
        .then((response) => {
            pages = response.data['pages']
            let data = response.data['data']
            data.forEach(el => {
                let item = el['item']
                let url = item['url']
                let title = item['title']
                let brief = item['brief']
                let cover_image_url = item['cover_image_url']
                let created_time = el['created_time']
                let comment_text = el['comment_text']
                let rating_grade = el['rating_grade']

                let ratingText = created_time.split('T')[0];
                if (rating_grade != null && rating_grade > 0) {
                  let starNum = Math.round(rating_grade / 2);
                  let starLabel = renderStar(String(starNum));
                  if (starLabel) {
                    ratingText += " / " + starLabel;
                  }
                }

                datas.push({
                  title: title,
                  alt: "https://neodb.social" + url,
                  image: cover_image_url,
                  meta: brief,
                  rating: ratingText,
                  comment: comment_text
              })
            });
        })
        .catch((error) => {
          console.error(error);
        });
    return pages
  }

module.exports.fetchData = async function (token, referer, type, timeout, proxy) {

    let wishlist = await this.fetchA(token, 'wishlist', timeout, type, proxy)
    let progress = await this.fetchA(token, 'progress', timeout, type, proxy)
    let complete = await this.fetchA(token, 'complete', timeout, type, proxy)

    return {
        wishlist: wishlist,
        progress: progress,
        complete: complete
    }
}
