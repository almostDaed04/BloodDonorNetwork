const requestService = require('../services/requestService');

exports.createRequest = async (req, res) => {
  try {
    console.log("POST /api/requests hit");   
    console.log("BODY:", req.body);          

    delete req.body.request_id;

    const request = await requestService.createRequest(req.body);

    res.status(201).json(request);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};


exports.fulfillRequest = async (req, res) => {
  try {
    const result = await requestService.fulfillRequest(req.params.id);
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await requestService.getAllRequests(req.query);
    res.json(requests);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};

exports.cancelRequest = async (req, res) => {
  try {
    const result = await requestService.cancelRequest(req.params.id);
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};