import Header from "./Header";
import Footer from "./Footer";

function Layout({children}){
  return(
    <div style={{background:"#f1f5f9",minHeight:"100vh"}}>
      <Header/>

      <div style={{padding:25}}>
        {children}
      </div>

      <Footer/>
    </div>
  );
}

export default Layout;