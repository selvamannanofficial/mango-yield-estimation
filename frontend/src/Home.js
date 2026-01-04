import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Card, Navbar, Nav } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom'; // Update to useNavigate

function Home() {
  const navigate = useNavigate(); // Hook to navigate to another page

  // Mango facts array with emojis
  const facts = [
    "🍋 Mangoes are known as the 'King of Fruits' in many parts of the world.",
    "🌍 India is the largest producer of mangoes, accounting for about 40% of the world’s mangoes.",
    "💪 Mangoes are a rich source of vitamin C, which helps boost immunity.",
    "🌳 Mango trees can live for over 100 years and still bear fruit.",
    "🏋️‍♂️ The largest mango ever recorded weighed over 5 pounds (2.27 kg).",
    "🛸 Mangoes are believed to have originated in India more than 4,000 years ago.",
    "🍊 There are over 400 varieties of mangoes in the world.",
    "💖 Mangoes are a symbol of love in many cultures, especially in India.",
    "🍃 Mangoes are not only delicious, but their leaves are used for religious ceremonies in India.",
    "✨ The mango fruit is rich in antioxidants, promoting skin health.",
    "❤️ Mangoes can help lower cholesterol levels due to their high fiber content.",
    "🍽 Mangoes are great for digestion as they contain enzymes like amylase.",
    "🍹 Mangoes can be eaten in various forms: raw, ripe, pickled, dried, or juiced.",
    "🥗 Mangoes are highly nutritious and contain vitamin A, B6, and folate.",
    "🌞 Mangoes are a delicious and refreshing treat during the summer months."
  ];

  const [currentFactIndex, setCurrentFactIndex] = useState(0);

  // Update fact every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFactIndex((prevIndex) => (prevIndex + 1) % facts.length);
    }, 10000); // Change fact every 10 seconds

    return () => clearInterval(interval); // Clean up the interval on component unmount
  }, [facts.length]); // Add facts.length as a dependency


  // Function to handle navigation to the upload page
  const handleUploadRedirect = (section) => {
    navigate(`/upload`, {
      state: {
        session: section
      }, // Pass the data as state
    }); // Use navigate instead of history.push
  };

  return (
    <>
      {/* Header */}
      <Navbar bg="dark" variant="dark" expand="lg" className="px-4">
        <Navbar.Brand href="#">🍋 Mango Detection</Navbar.Brand>
      </Navbar>

      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="border-bottom">
        <Nav className="mx-auto">
          <Nav.Link href="#mango-facts" className="mx-3">Mango Facts</Nav.Link>
          <Nav.Link href="#mango-detection" className="mx-3">Mango Detection</Nav.Link>
          <Nav.Link href="#find-ripeness" className="mx-3">Find Ripeness</Nav.Link>
          <Nav.Link href="#find-health" className="mx-3">Find Health</Nav.Link>
        </Nav>
      </Navbar>

      {/* Mango Facts Section */}
      <section id="mango-facts" className="py-5 bg-light">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center">
              <Card className="shadow-lg p-4">
                <Card.Body>
                  <h2 className="section-title">🍋 Mango Facts</h2>
                  <p className="fact-text">{facts[currentFactIndex]}</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Mango Detection Section */}
      <section id="mango-detection" className="py-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center">
              <Card className="shadow-lg p-4">
                <Card.Body>
                  <h2 className="section-title">🍋 Mango Detection</h2>
                  <p>Detect mangoes from aerial or close-up images using our AI-powered detection model.</p>
                  <Button variant="primary" onClick={() => handleUploadRedirect('detection')}>Start Detection</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Ripeness Detection Section */}
      <section id="find-ripeness" className="py-5 bg-light">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center">
              <Card className="shadow-lg p-4">
                <Card.Body>
                  <h2 className="section-title">🍃 Ripeness Analysis</h2>
                  <p>Find out how ripe your mango is from just an image!</p>
                  <Button variant="success" onClick={() => handleUploadRedirect('ripeness')}>Check Ripeness</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Health Detection Section */}
      <section id="find-health" className="py-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} className="text-center">
              <Card className="shadow-lg p-4">
                <Card.Body>
                  <h2 className="section-title">🧪 Health Inspection</h2>
                  <p>Analyze the health status of your mango to detect any diseases or damages.</p>
                  <Button variant="danger" onClick={() => handleUploadRedirect('health')}>Check Health</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Footer */}
      <footer className="footer bg-dark text-white text-center py-4">
        <Container>
          <Row>
            <Col md={6}>
              <h5>About Us</h5>
              <p>
                We are a research-driven team using AI to identify mango ripeness, health, and type from drone images.
              </p>
            </Col>
            <Col md={6}>
              <h5>Contact Info</h5>
              <p>Email: mangoai@project.com</p>
              <p>Phone: +91 9003814322</p>
            </Col>
          </Row>
        </Container>
      </footer>
    </>
  );
}

export default Home;
